import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { AgentCheckpoints } from './agent-checkpoints.component';
import type { AgentCheckpointsProps } from './agent-checkpoints.types';

const checkpoints = [
  { id: 'a', label: 'Copied it', time: '10:12', added: 12 },
  { id: 'b', label: 'Added days', time: '10:18', added: 4, removed: 2 },
  { id: 'c', label: 'Rewrote it', time: '10:20' },
];

it('asks first, says what it undoes, and tries again after a failure', async () => {
  const user = userEvent.setup();
  const onRestore = vi
    .fn<AgentCheckpointsProps['onRestore']>()
    .mockRejectedValueOnce(new Error('A file is open.'))
    .mockResolvedValueOnce();
  const { container } = render(
    <AgentCheckpoints checkpoints={checkpoints} currentId="b" onRestore={onRestore} />,
  );
  await user.click(screen.getByRole('button', { name: 'Go back to Copied it' }));
  expect(onRestore).not.toHaveBeenCalled();
  expect(screen.getByText('Undoes 1 step. You can come back.')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Go back' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('A file is open.');
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull());
  expect(onRestore).toHaveBeenLastCalledWith('a', { signal: expect.any(AbortSignal) });
  expect((await axe.run(container)).violations).toEqual([]);
});

it('offers the way forward, and gives the focus back when you cancel', async () => {
  const user = userEvent.setup();
  render(<AgentCheckpoints checkpoints={checkpoints} currentId="b" onRestore={() => {}} />);
  const forward = screen.getByRole('button', { name: 'Go forward to Rewrote it' });
  await user.click(forward);
  expect(screen.getByText('Brings back 1 step.')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(forward).toHaveFocus();
  expect(screen.getByText('You are here').closest('li')).toHaveAttribute('aria-current', 'step');
});
