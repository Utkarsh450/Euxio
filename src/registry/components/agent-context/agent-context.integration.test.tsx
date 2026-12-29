import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { AgentContext } from './agent-context.component';
import type { AgentContextProps } from './agent-context.types';

const first = [
  { id: 'rules', label: 'Rules', tokens: 10_000, fixed: true },
  { id: 'chat', label: 'Chat', tokens: 85_000 },
];
function Example(props: Pick<AgentContextProps, 'onMakeRoom'>) {
  const [parts, setParts] = useState(first);
  return (
    <AgentContext
      {...props}
      title="Agent"
      parts={parts}
      limit={100_000}
      onRemove={(id) => setParts((now) => now.filter((part) => part.id !== id))}
    />
  );
}

it('takes out a part, but not one that has to stay', async () => {
  const { container } = render(<Example />);
  expect(screen.getByText('Nearly full, 5k free')).toBeVisible();
  expect((await axe.run(container)).violations).toEqual([]);
  expect(screen.queryByRole('button', { name: 'Take out Rules' })).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Take out Chat' }));
  expect(screen.getByText('90k free')).toBeVisible();
  // The button is gone, so the keyboard goes on from the card.
  await waitFor(() => expect(screen.getByRole('region')).toHaveFocus());
});

it('offers to make room only when it is tight, and says when that fails', async () => {
  const onMakeRoom = vi
    .fn<NonNullable<AgentContextProps['onMakeRoom']>>()
    .mockRejectedValue(new Error('No connection'));
  render(<Example onMakeRoom={onMakeRoom} />);
  await userEvent.click(screen.getByRole('button', { name: 'Make room' }));
  expect(await screen.findByText('No connection')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Take out Chat' }));
  expect(screen.queryByRole('button', { name: 'Make room' })).toBeNull();
});
