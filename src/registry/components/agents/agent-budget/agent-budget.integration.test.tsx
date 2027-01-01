import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { AgentBudget } from './agent-budget.component';

const lines = [
  { id: 'model', label: 'Model', note: '40 calls', amount: 8.5 },
  { id: 'search', label: 'Search', amount: 1.5 },
];

it('asks at the limit, and names the new one', async () => {
  const onLimitChange = vi.fn<(limit: number) => void>();
  const onStop = vi.fn<() => void>();
  const props = { title: 'Research', lines, status: 'running', onLimitChange, onStop } as const;
  const { container, rerender } = render(<AgentBudget {...props} limit={20} />);
  expect(screen.getByText('$10.00')).toBeInTheDocument();
  expect(screen.queryByText(/^Stopped/)).toBeNull();

  rerender(<AgentBudget {...props} limit={10} />);
  await waitFor(() => expect(screen.getByText('Stopped at the limit of $10.')).toBeVisible());
  expect((await axe.run(container)).violations).toEqual([]);
  await userEvent.click(screen.getByRole('button', { name: 'Raise to $15' }));
  expect(onLimitChange).toHaveBeenCalledWith(15);
  await userEvent.click(screen.getByRole('button', { name: 'End here' }));
  expect(onStop).toHaveBeenCalledOnce();
});

it('sends people to an admin when they may not raise it', () => {
  render(<AgentBudget title="Research" lines={lines} limit={10} status="running" />);
  expect(screen.getByText(/Ask an admin/)).toBeVisible();
  expect(screen.queryByRole('button')).toBeNull();
});
