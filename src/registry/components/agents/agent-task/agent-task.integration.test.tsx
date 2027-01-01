import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { AgentTask } from './agent-task.component';
import type { AgentTaskProps, Subtask } from './agent-task.types';

const subtasks: Subtask[] = [
  { id: 'a', label: 'Read', status: 'done', agent: 'scout', retry: 'Slow page', retries: 2 },
  { id: 'b', label: 'Write', status: 'running', agent: 'scout', activity: ['Drafting', 'Cutting'] },
  { id: 'c', label: 'Check', status: 'queued' },
];
const setup = (props: Partial<AgentTaskProps> = {}) =>
  render(
    <AgentTask
      title="Launch"
      priority="high"
      runtime={65}
      agents={[{ id: 'scout', name: 'Scout', color: '#0b7a5c' }]}
      subtasks={subtasks}
      {...props}
    />,
  );
const toggle = () => screen.getByRole('button', { name: /^Launch, \d+% done$/ });

it('says the most important things while it is folded', () => {
  setup();
  expect(toggle()).toHaveAccessibleName('Launch, 33% done');
  expect(toggle()).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByText('High')).toBeInTheDocument();
  expect(screen.getByText('1 min 5 s')).toBeInTheDocument();
  expect(screen.getByText('Scout')).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Working on: Write');
  expect(screen.queryByRole('list', { name: 'Subtasks' })).toBeNull();
});

it('unfolds the subtasks, and folds with Escape', async () => {
  const onOpenChange = vi.fn<(open: boolean) => void>();
  setup({ onOpenChange });
  await userEvent.click(toggle());
  const rows = within(screen.getByRole('list', { name: 'Subtasks' })).getAllByRole('listitem');
  expect(rows[0]).toHaveTextContent('Done, Scout');
  expect(rows[0]).toHaveTextContent('tried again 2 times: Slow page');
  expect(rows[1]).toHaveTextContent('Running');
  expect(rows[2]).toHaveTextContent('Queued');
  await userEvent.keyboard('{Escape}');
  expect(toggle()).toHaveFocus();
  expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  await waitFor(() => expect(screen.queryByRole('list', { name: 'Subtasks' })).toBeNull());
});

it('ends in the state of the last click', async () => {
  setup();
  for (let click = 0; click < 5; click += 1) await userEvent.click(toggle());
  expect(toggle()).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getAllByRole('list', { name: 'Subtasks' })).toHaveLength(1);
});

it('can be controlled', async () => {
  const onOpenChange = vi.fn<(open: boolean) => void>();
  setup({ open: true, onOpenChange });
  await userEvent.click(toggle());
  expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  expect(toggle()).toHaveAttribute('aria-expanded', 'true');
});

it('branches off after a retry', () => {
  const { container } = setup({ defaultOpen: true });
  const links = [...container.querySelectorAll('[data-link]')];
  expect(links.map((link) => link.getAttribute('data-link'))).toEqual(['branch', 'straight']);
});

it('says why something failed and offers to try again', async () => {
  const onRetry = vi.fn<(id: string) => void>();
  const failed: Subtask = { id: 'b', label: 'Write', status: 'failed', error: 'No network' };
  setup({ defaultOpen: true, onRetry, subtasks: [failed] });
  expect(screen.getByText('Write: No network')).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Failed: Write');
  await userEvent.click(screen.getByRole('button', { name: 'Retry Write' }));
  expect(onRetry).toHaveBeenCalledExactlyOnceWith('b');
});

it('has a menu that works with the keyboard and does not fold the card', async () => {
  const [onCopy, onStop] = [vi.fn<() => void>(), vi.fn<() => void>()];
  setup({
    defaultOpen: true,
    actions: [
      { id: 'copy', label: 'Copy link', onSelect: onCopy },
      { id: 'stop', label: 'Stop', danger: true, onSelect: onStop },
    ],
  });
  const button = screen.getByRole('button', { name: 'Actions for Launch' });
  await userEvent.click(button);
  expect(screen.getByRole('menuitem', { name: 'Copy link' })).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  expect(button).toHaveFocus();
  expect(toggle()).toHaveAttribute('aria-expanded', 'true');
  await userEvent.click(button);
  await userEvent.keyboard('{ArrowDown}{Enter}');
  expect(onStop).toHaveBeenCalledOnce();
  expect(onCopy).not.toHaveBeenCalled();
  expect(button).toHaveFocus();
});

it('has no automatic accessibility violations', async () => {
  const action = { id: 'copy', label: 'Copy link', onSelect: () => {} };
  const { container } = setup({ defaultOpen: true, actions: [action] });
  await userEvent.click(screen.getByRole('button', { name: 'Actions for Launch' }));
  expect((await axe.run(container)).violations).toEqual([]);
});
