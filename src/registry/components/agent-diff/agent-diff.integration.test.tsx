import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { AgentDiff } from './agent-diff.component';
import type { AgentDiffProps, DiffFile } from './agent-diff.types';

const make = (name: string, more: Partial<DiffFile> = {}): DiffFile => ({
  id: name,
  path: `src/${name}.ts`,
  change: 'edited',
  patch: `@@ -1 +1 @@\n-old ${name}\n+new ${name}\n`,
  status: 'waiting',
  ...more,
});
const three = ['one', 'two', 'three'].map((name) => make(name));
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const isOpen = (name: string) => button(new RegExp(`^${name}.ts`)).getAttribute('aria-expanded');

function Review({ onDecide, ...props }: Partial<AgentDiffProps>) {
  const [files, setFiles] = useState(props.files ?? three);
  return (
    <AgentDiff
      {...props}
      files={files}
      onDecide={(ids, status) => {
        onDecide?.(ids, status);
        setFiles(files.map((file) => (ids.includes(file.id) ? { ...file, status } : file)));
      }}
    />
  );
}

it('opens the next file after every answer', async () => {
  render(<Review />);
  expect([isOpen('one'), isOpen('two')]).toEqual(['true', 'false']);
  await userEvent.click(button('Approve one.ts'));
  expect([isOpen('one'), isOpen('two')]).toEqual(['false', 'true']);
  expect(screen.getByText('1 of 3')).toBeInTheDocument();
  await userEvent.click(button('Undo for one.ts'));
  expect([isOpen('one'), isOpen('two')]).toEqual(['true', 'false']);
});

it('keeps the keyboard at the file that got the answer', async () => {
  render(<Review />);
  button('Reject one.ts').focus();
  await userEvent.keyboard('{Enter}');
  expect(screen.getByRole('listitem', { name: 'src/one.ts' })).toHaveFocus();
});

it('answers for all, but leaves given answers alone', async () => {
  const onDecide = vi.fn<AgentDiffProps['onDecide']>();
  render(<Review onDecide={onDecide} />);
  expect(button('Approve all')).toBeInTheDocument();
  await userEvent.click(button('Reject two.ts'));
  await userEvent.click(button('Approve the rest'));
  expect(onDecide).toHaveBeenLastCalledWith(['one', 'three'], 'approved');
  expect(screen.getAllByText('2 approved, 1 rejected').length).toBeGreaterThan(0);
  expect(screen.queryByRole('button', { name: /^Approve/ })).toBeNull();
});

it('has only one pair of buttons for a single file', () => {
  render(<Review files={[make('one')]} />);
  expect(screen.getAllByRole('button', { name: /^(?:Approve|Reject)/ })).toHaveLength(2);
  expect(button('Approve')).toBeInTheDocument();
});

it('sends nothing twice while an answer is on its way', async () => {
  const onDecide = vi.fn<AgentDiffProps['onDecide']>();
  render(<AgentDiff files={[make('one', { pending: true }), make('two')]} onDecide={onDecide} />);
  await userEvent.click(button('Approve one.ts'));
  expect(onDecide).not.toHaveBeenCalled();
  await userEvent.click(button('Approve all'));
  expect(onDecide).toHaveBeenCalledExactlyOnceWith(['two'], 'approved');
});

it('shows an error at its file, and says it once', () => {
  render(<AgentDiff files={[make('one', { error: 'Lost' }), make('two')]} onDecide={() => {}} />);
  const row = screen.getByRole('listitem', { name: 'src/one.ts' });
  expect(within(row).getByText('Lost')).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Did not work: one.ts. Lost');
});

it('does what its owner says about open files', async () => {
  const onOpenIdsChange = vi.fn<(ids: string[]) => void>();
  const { rerender } = render(
    <AgentDiff
      files={three}
      onDecide={() => {}}
      openIds={['two']}
      onOpenIdsChange={onOpenIdsChange}
    />,
  );
  await userEvent.click(button(/^three.ts/));
  expect(onOpenIdsChange).toHaveBeenCalledExactlyOnceWith(['two', 'three']);
  expect(isOpen('three')).toBe('false');
  rerender(<AgentDiff files={three} onDecide={() => {}} openIds={['three']} />);
  expect([isOpen('two'), isOpen('three')]).toEqual(['false', 'true']);
});

it('opens only what people open when there is a start', async () => {
  render(<Review defaultOpenIds={['three']} />);
  expect([isOpen('one'), isOpen('three')]).toEqual(['false', 'true']);
  await userEvent.click(button('Approve three.ts'));
  expect([isOpen('one'), isOpen('two'), isOpen('three')]).toEqual(['false', 'false', 'false']);
});

it('draws a very long file in two parts', async () => {
  const rows = Array.from({ length: 1500 }, (_, at) => `+row ${at}`).join('\n');
  render(
    <Review files={[make('one', { change: 'added', patch: `@@ -0,0 +1,1500 @@\n${rows}\n` })]} />,
  );
  expect(screen.queryByText('row 1499')).toBeNull();
  await userEvent.click(button('Show all 1,500 lines'));
  expect(screen.getByText('row 1499')).toBeInTheDocument();
});

it('explains files without lines, and an empty list', () => {
  const { rerender } = render(
    <AgentDiff files={[make('one', { change: 'renamed', patch: '' })]} onDecide={() => {}} />,
  );
  expect(screen.getByText('Only the name changed.')).toBeInTheDocument();
  rerender(<AgentDiff files={[]} onDecide={() => {}} />);
  expect(screen.getByText('No files changed.')).toBeInTheDocument();
});

it('has no accessibility violations, before and after the answers', async () => {
  const { container } = render(<Review />);
  expect((await axe.run(container)).violations).toEqual([]);
  await userEvent.click(button('Reject one.ts'));
  await userEvent.click(button('Approve the rest'));
  expect((await axe.run(container)).violations).toEqual([]);
});
