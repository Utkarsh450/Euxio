import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { LiveRuns } from './live-runs.component';
import type { LiveRun } from './live-runs.types';

const agent = { id: 'scout', name: 'Scout', color: '#0b7f7f' };
const runs: readonly LiveRun[] = [
  {
    id: 'a',
    title: 'Compare prices',
    agent,
    note: 'Reading',
    activity: 'searching',
    seconds: 65,
    pulse: [0.5],
    isMine: true,
  },
  {
    id: 'b',
    title: 'Pay invoice',
    agent,
    note: 'Asks for your OK',
    activity: 'waiting',
    seconds: 3,
    pulse: [],
  },
];

it('names every run, and opens the one people choose', async () => {
  const onOpen = vi.fn<(id: string) => void>();
  const { container } = render(<LiveRuns runs={runs} onOpen={onOpen} />);
  expect(screen.getByText('1 running, 1 needs you')).toBeVisible();
  expect((await axe.run(container)).violations).toEqual([]);
  await userEvent.click(
    screen.getByRole('button', { name: 'Searching: Compare prices Reading Scout, 1:05' }),
  );
  expect(onOpen).toHaveBeenCalledWith('a');
});

it('shows only what fits the filter', async () => {
  render(<LiveRuns runs={runs} onOpen={() => {}} />);
  await userEvent.click(screen.getByRole('button', { name: 'Needs you 1' }));
  await waitFor(() => expect(screen.queryByText('Compare prices')).toBeNull());
  expect(screen.getByText('Pay invoice')).toBeInTheDocument();
});

it('has words for an empty list', async () => {
  render(<LiveRuns runs={[]} onOpen={() => {}} />);
  expect(screen.getByText('No runs yet.')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Needs you 0' }));
  expect(screen.getByText('Nobody waits for you.')).toBeVisible();
});
