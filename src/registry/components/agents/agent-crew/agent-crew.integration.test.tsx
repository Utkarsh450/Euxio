import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { AgentCrew } from './agent-crew.component';

const shared = {
  lead: { id: 'mara', name: 'Mara', color: '#b8502f' },
  task: 'Moving',
  members: [
    {
      id: 'otto',
      name: 'Otto',
      color: '#3f6fd1',
      doing: 'Reads prices',
      status: 'working',
      steps: 4,
      done: 1,
      order: 'Ask before you round.',
    },
    {
      id: 'rui',
      name: 'Rui',
      color: '#a86a00',
      doing: 'Waits for Otto',
      status: 'waiting',
      steps: 2,
      done: 0,
    },
  ],
  seconds: 64,
  cost: '$0.19',
  history: [['otto'], ['otto', 'mara']],
} as const;

it('is a pill that opens, and shows what the lead asked for', async () => {
  const user = userEvent.setup();
  const onOpenChange = vi.fn<(open: boolean) => void>();
  const { container } = render(<AgentCrew {...shared} onOpenChange={onOpenChange} />);
  const pill = screen.getByRole('button', { name: /^Moving.*6 steps$/ });
  expect(pill).toHaveAttribute('aria-expanded', 'false');
  await user.click(pill);
  expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
  expect(pill).toHaveAttribute('aria-expanded', 'true');
  await user.click(screen.getByRole('button', { name: /^Otto/ }));
  expect(screen.getByText('Ask before you round.')).toBeInTheDocument();
  // Nothing was asked of the other one yet.
  expect(screen.getByRole('button', { name: /^Rui/ })).toBeDisabled();
  expect(container.querySelectorAll('[data-pixel]')).toHaveLength(3);
  expect((await axe.run(container)).violations).toEqual([]);
  await user.click(screen.getByRole('button', { name: /^Otto/ }));
  await waitFor(() => expect(screen.queryByText('Ask before you round.')).toBeNull());
});
