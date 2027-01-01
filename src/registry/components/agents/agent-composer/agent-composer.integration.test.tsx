import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { AgentComposer } from './agent-composer.component';
import type { AgentComposerProps, ComposerAttachment } from './agent-composer.types';

const mentions = ['Builder', 'Reviewer', 'Writer'].map((label) => ({
  id: label.toLowerCase(),
  label,
}));
const done: ComposerAttachment = { id: 'a', name: 'a.pdf', size: 1000, status: 'done' };
const field = () => screen.getByRole('textbox', { name: 'Message' });
const button = (name: string) => screen.getByRole('button', { name });
const options = () => screen.queryAllByRole('option').map((one) => one.textContent?.trim());

function Composer({ value: start = '', ...props }: Partial<AgentComposerProps>) {
  const [value, setValue] = useState(start);
  return (
    <AgentComposer
      label="Message"
      onSend={() => {}}
      mentions={mentions}
      {...props}
      value={value}
      onValueChange={setValue}
    />
  );
}

it('sends with Enter, and starts a new line with Shift and Enter', async () => {
  const onSend = vi.fn<AgentComposerProps['onSend']>();
  render(<Composer onSend={onSend} attachments={[done]} />);
  await userEvent.type(field(), 'One{Shift>}{Enter}{/Shift}Two ');
  expect(field()).toHaveValue('One\nTwo ');
  await userEvent.keyboard('{Enter}');
  expect(onSend).toHaveBeenCalledExactlyOnceWith({
    text: 'One\nTwo',
    mentions: [],
    attachments: ['a'],
  });
  // Emptying it is the job of the owner.
  expect(field()).toHaveValue('One\nTwo ');
});

it('does not send nothing', async () => {
  const onSend = vi.fn<AgentComposerProps['onSend']>();
  render(<Composer onSend={onSend} value="   " />);
  await userEvent.click(button('Send'));
  await userEvent.type(field(), '{Enter}');
  expect(onSend).not.toHaveBeenCalled();
});

it('mentions with the keyboard, and sends each one once', async () => {
  const onSend = vi.fn<AgentComposerProps['onSend']>();
  render(<Composer onSend={onSend} />);
  await userEvent.type(field(), 'Ask @');
  expect(options()).toEqual(['Builder', 'Reviewer', 'Writer']);
  await userEvent.keyboard('{ArrowUp}');
  expect(field()).toHaveAccessibleName('Message');
  expect(screen.getByRole('option', { selected: true })).toHaveTextContent('Writer');
  await userEvent.keyboard('{Enter}');
  expect(field()).toHaveValue('Ask @Writer ');
  expect(onSend).not.toHaveBeenCalled();
  await userEvent.type(field(), 'and @rev{Tab}and @Writer');
  expect(field()).toHaveValue('Ask @Writer and @Reviewer and @Writer');
  await userEvent.keyboard('{Enter}');
  expect(onSend.mock.calls[0]?.[0].mentions).toEqual(['writer', 'reviewer']);
});

it('closes the list with Escape, and Enter sends again', async () => {
  const onSend = vi.fn<AgentComposerProps['onSend']>();
  render(<Composer onSend={onSend} />);
  await userEvent.type(field(), '@b{Escape}');
  await vi.waitFor(() => expect(options()).toEqual([]));
  await userEvent.type(field(), 'u');
  expect(options()).toEqual([]);
  await userEvent.keyboard('{Enter}');
  expect(onSend).toHaveBeenCalledOnce();
});

it('mentions with a click, and keeps the focus in the text', async () => {
  render(<Composer value="Hi" />);
  await userEvent.click(field());
  await userEvent.click(button('Mention'));
  await userEvent.click(screen.getByRole('option', { name: 'Reviewer' }));
  expect(field()).toHaveValue('Hi @Reviewer ');
  expect(field()).toHaveFocus();
});

it('removes a mention as a whole', async () => {
  render(<Composer value="Hi @Builder" />);
  await userEvent.type(field(), '{Backspace}');
  expect(field()).toHaveValue('Hi ');
});

it('leaves the search to its owner, and remembers who was picked', async () => {
  const onMentionSearch = vi.fn<(query: string) => void>();
  const onSend = vi.fn<AgentComposerProps['onSend']>();
  const { rerender } = render(<Composer onMentionSearch={onMentionSearch} onSend={onSend} />);
  await userEvent.type(field(), '@x');
  expect(onMentionSearch.mock.calls).toEqual([[''], ['x']]);
  expect(options()).toHaveLength(3);
  await userEvent.keyboard('{Enter}');
  rerender(<Composer onMentionSearch={onMentionSearch} onSend={onSend} mentions={[]} />);
  await userEvent.keyboard('{Enter}');
  expect(onSend.mock.calls[0]?.[0].mentions).toEqual(['builder']);
});

it('turns Send into Stop, and keeps what is written', async () => {
  const onStop = vi.fn<() => void>();
  const onSend = vi.fn<AgentComposerProps['onSend']>();
  render(<Composer status="running" onStop={onStop} onSend={onSend} />);
  await userEvent.type(field(), 'Next{Enter}');
  expect(onSend).not.toHaveBeenCalled();
  expect(field()).toHaveValue('Next');
  await userEvent.click(button('Stop'));
  expect(onStop).toHaveBeenCalledOnce();
});

it('waits for files, and says why', async () => {
  const onSend = vi.fn<AgentComposerProps['onSend']>();
  const onRetryAttachment = vi.fn<(id: string) => void>();
  const props = { value: 'Hi', onSend, onRetryAttachment };
  const { rerender } = render(
    <Composer {...props} attachments={[{ ...done, status: 'running', progress: 0.4 }]} />,
  );
  expect(screen.getByText('Adding, 40%')).toBeInTheDocument();
  await userEvent.type(field(), '{Enter}');
  rerender(<Composer {...props} attachments={[{ ...done, status: 'failed', error: 'Too big' }]} />);
  expect(screen.getByText('1 file failed')).toBeInTheDocument();
  await userEvent.type(field(), '{Enter}');
  expect(onSend).not.toHaveBeenCalled();
  await userEvent.click(button('Retry a.pdf'));
  expect(onRetryAttachment).toHaveBeenCalledExactlyOnceWith('a');
  expect(field()).toHaveFocus();
});

it('goes to the next file when one is removed', async () => {
  const onRemoveAttachment = vi.fn<(id: string) => void>();
  render(
    <Composer
      attachments={[done, { ...done, id: 'b', name: 'b.pdf' }]}
      onRemoveAttachment={onRemoveAttachment}
    />,
  );
  await userEvent.click(button('Remove a.pdf'));
  expect(onRemoveAttachment).toHaveBeenCalledExactlyOnceWith('a');
  expect(button('Remove b.pdf')).toHaveFocus();
});

it('takes dropped and pasted files, but only welcome ones', () => {
  const onAttach = vi.fn<(files: File[]) => void>();
  render(<Composer onAttach={onAttach} accept="image/*" />);
  const image = new File(['x'], 'x.png', { type: 'image/png' });
  const other = new File(['x'], 'x.exe');
  const dataTransfer = { files: [image, other], types: ['Files'] };
  fireEvent.dragEnter(field(), { dataTransfer });
  expect(screen.getByText('Drop to add')).toBeInTheDocument();
  fireEvent.drop(field(), { dataTransfer });
  expect(screen.queryByText('Drop to add')).toBeNull();
  expect(onAttach).toHaveBeenCalledExactlyOnceWith([image]);
  expect(screen.getAllByText(/^x.exe cannot be added/).length).toBeGreaterThan(0);
  fireEvent.paste(field(), { clipboardData: { files: [image], types: ['Files'] } });
  expect(onAttach).toHaveBeenCalledTimes(2);
  // A table from an office program: the text goes in, not its picture.
  fireEvent.paste(field(), { clipboardData: { files: [image], types: ['text/plain', 'Files'] } });
  expect(onAttach).toHaveBeenCalledTimes(2);
});

it('stops at the longest length, and does nothing while it is off', async () => {
  const onSend = vi.fn<AgentComposerProps['onSend']>();
  const { rerender } = render(<Composer value="Hello you" maxLength={5} onSend={onSend} />);
  expect(screen.getByText('4 characters too long')).toBeInTheDocument();
  await userEvent.type(field(), '{Enter}');
  rerender(<Composer value="Hello you" disabled onSend={onSend} />);
  await userEvent.click(button('Send'));
  expect(field()).toBeDisabled();
  expect(onSend).not.toHaveBeenCalled();
});

it('has no accessibility violations, with the list open and after a failure', async () => {
  const { container, rerender } = render(<Composer attachments={[done]} onAttach={() => {}} />);
  await userEvent.type(field(), '@');
  expect((await axe.run(container)).violations).toEqual([]);
  rerender(<Composer status="failed" error="Offline" />);
  expect((await axe.run(container)).violations).toEqual([]);
});
