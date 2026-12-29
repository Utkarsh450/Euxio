import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { AgentConnections } from './agent-connections.component';
import type { AgentConnection, AgentConnectionsProps } from './agent-connections.types';

const base = { address: 'a.dev', icon: null } as const;
const connections: readonly AgentConnection[] = [
  {
    ...base,
    id: 'git',
    name: 'Git',
    status: 'on',
    tools: [{ id: 'read', name: 'read_file', access: 'ask' }],
  },
  { ...base, id: 'mail', name: 'Mail', status: 'failed', error: 'Key ran out', tools: [] },
  { ...base, id: 'cal', name: 'Calendar', status: 'off', tools: [] },
];
const handlers = () => ({
  onToggle: vi.fn<AgentConnectionsProps['onToggle']>(),
  onRetry: vi.fn<NonNullable<AgentConnectionsProps['onRetry']>>(),
  onAccessChange: vi.fn<AgentConnectionsProps['onAccessChange']>(),
  onAdd: vi.fn<() => void>(),
});

it('opens a server and changes what one of its tools may do', async () => {
  const on = handlers();
  const { container } = render(<AgentConnections connections={connections} {...on} />);
  expect(screen.getByText('1 of 3 on')).toBeVisible();
  const git = screen.getByRole('button', { name: 'Git 1 tool, 1 asks first' });
  await userEvent.click(git);
  expect(git).toHaveAttribute('aria-expanded', 'true');
  expect((await axe.run(container)).violations).toEqual([]);
  const use = screen.getByRole('group', { name: 'Use of read_file' });
  expect(within(use).getByRole('radio', { name: 'Ask' })).toBeChecked();
  await userEvent.click(within(use).getByRole('radio', { name: 'Always' }));
  expect(on.onAccessChange).toHaveBeenCalledWith('git', 'read', 'always');
});

it('switches servers, tries a broken one again, and adds one', async () => {
  const on = handlers();
  render(<AgentConnections connections={connections} {...on} />);
  await userEvent.click(screen.getByRole('switch', { name: 'Calendar' }));
  await userEvent.click(screen.getByRole('switch', { name: 'Git' }));
  expect(on.onToggle.mock.calls).toEqual([
    ['cal', true],
    ['git', false],
  ]);
  expect(screen.getByRole('status')).toHaveTextContent('Mail: Key ran out');
  await userEvent.click(screen.getByRole('button', { name: 'Retry Mail' }));
  expect(on.onRetry).toHaveBeenCalledWith('mail');
  await userEvent.click(screen.getByRole('button', { name: 'Add server' }));
  expect(on.onAdd).toHaveBeenCalledOnce();
});

it('says what a server is for when there is none', () => {
  render(<AgentConnections connections={[]} {...handlers()} />);
  expect(screen.getByText(/^Without a server/)).toBeVisible();
});
