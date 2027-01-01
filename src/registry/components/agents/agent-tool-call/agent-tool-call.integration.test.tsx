import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { AgentToolCall } from './agent-tool-call.component';
import type { AgentToolCallProps } from './agent-tool-call.types';

const call = (more: Partial<AgentToolCallProps>) => (
  <AgentToolCall
    name="search_web"
    status="done"
    summary="Look for plans"
    input={{ query: 'crm', limit: 3 }}
    output="Two plans"
    {...more}
  />
);

const setup = (first: Partial<AgentToolCallProps> = {}) => {
  const view = render(call(first));
  return { ...view, change: (more: Partial<AgentToolCallProps>) => view.rerender(call(more)) };
};
const line = () => screen.getByRole('button', { name: /^search_web/ });

it('is one line that opens and closes with the keyboard', async () => {
  const onOpenChange = vi.fn<(open: boolean) => void>();
  setup({ onOpenChange, duration: 1.5, className: 'mt-2' });
  expect(screen.getByRole('region', { name: 'search_web' })).toHaveClass('mt-2');
  expect(line()).toHaveTextContent('1.5 s');
  expect(line()).toHaveTextContent('Done');
  expect(line()).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByText('Two plans').closest('[inert]')).not.toBeNull();
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  expect(line()).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByText('Two plans').closest('[inert]')).toBeNull();
  expect(screen.getByText('query')).toBeInTheDocument();
  expect(screen.getByText('crm')).toBeInTheDocument();
  await userEvent.keyboard(' ');
  expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
});

it('stays as it is told when it is controlled', async () => {
  const { change } = setup({ open: false });
  await userEvent.click(line());
  expect(line()).toHaveAttribute('aria-expanded', 'false');
  change({ open: true });
  expect(line()).toHaveAttribute('aria-expanded', 'true');
});

it('has nothing to open without input and output', () => {
  setup({ input: undefined, output: undefined });
  expect(screen.queryByRole('button')).toBeNull();
  expect(screen.getByText('Look for plans')).toBeInTheDocument();
});

it('says why it failed also when it is closed, and keeps the focus on a retry', async () => {
  const onRetry = vi.fn<() => void>();
  const { change } = setup({ status: 'failed', error: 'No answer', output: undefined, onRetry });
  expect(screen.getByText('No answer')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Retry search_web' }));
  expect(onRetry).toHaveBeenCalledOnce();
  change({ status: 'running', error: 'No answer', output: undefined, onRetry, attempt: 2 });
  expect(line()).toHaveFocus();
  expect(line()).toHaveTextContent('Try 2');
  expect(screen.queryByText('No answer')).toBeNull();
});

it.each([
  ['queued', 'It has not started yet.'],
  ['running', 'Nothing yet. It is still running.'],
  ['done', 'It returned nothing.'],
  ['failed', 'It failed before it returned anything.'],
] as const)('explains an empty output while it is %s', (status, text) => {
  setup({ status, output: undefined, defaultOpen: true });
  expect(screen.getByText(text)).toBeInTheDocument();
});

it('does not tell screen readers about every tenth of a second', () => {
  const { change } = setup({ status: 'running', duration: 0 });
  const spoken = screen.getByRole('status');
  const heard: string[] = [];
  const observer = new MutationObserver(() => heard.push(spoken.textContent));
  observer.observe(spoken, { childList: true, characterData: true, subtree: true });
  for (let tenth = 1; tenth < 80; tenth += 1) change({ status: 'running', duration: tenth / 10 });
  expect(observer.takeRecords()).toEqual([]);
  expect(heard).toEqual([]);
  expect(spoken).toHaveTextContent('search_web: Running');
});

it('copies what went in, and says so if the browser refuses', async () => {
  const user = userEvent.setup();
  setup({ defaultOpen: true });
  const write = vi.spyOn(navigator.clipboard, 'writeText');
  await user.click(screen.getByRole('button', { name: 'Copy output' }));
  expect(write).toHaveBeenCalledWith('Two plans');
  expect(await screen.findByRole('button', { name: 'Copied output' })).toBeInTheDocument();
  write.mockRejectedValueOnce(new Error('Not allowed'));
  await user.click(screen.getByRole('button', { name: 'Copy input' }));
  expect(await screen.findByRole('button', { name: 'Not copied input' })).toBeInTheDocument();
  await act(async () => {
    await new Promise((done) => {
      setTimeout(done, 1700);
    });
  });
  expect(screen.getByRole('button', { name: 'Copy input' })).toBeInTheDocument();
});

it('has no accessibility violations in any state', async () => {
  const { container, change } = setup({ defaultOpen: true });
  for (const status of ['queued', 'running', 'done', 'failed'] as const) {
    change({ status, error: 'No answer', onRetry: vi.fn<() => void>() });
    // oxlint-disable-next-line no-await-in-loop -- one check at a time is all axe can do
    expect((await axe.run(container)).violations).toEqual([]);
  }
});
