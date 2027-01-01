import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { expect, it } from 'vitest';
import { AgentMemory } from './agent-memory.component';
import type { MemoryItem } from './agent-memory.types';

function Example({ start }: { start: readonly MemoryItem[] }) {
  const [items, setItems] = useState(start);
  return <AgentMemory items={items} onItemsChange={setItems} canAdd />;
}
const two = [
  { id: 'a', text: 'Prices in euros', from: 'Chat' },
  { id: 'b', text: 'No releases on Friday', isNew: true },
];

it('corrects a line with Enter, and leaves it with Escape', async () => {
  const { container } = render(<Example start={two} />);
  expect((await axe.run(container)).violations).toEqual([]);
  await userEvent.click(screen.getByRole('button', { name: 'Prices in euros' }));
  await userEvent.keyboard(', no cents{Enter}');
  const line = await screen.findByRole('button', { name: 'Prices in euros, no cents' });
  await waitFor(() => expect(line).toHaveFocus());
  await userEvent.keyboard('{Enter} wrong{Escape}');
  expect(await screen.findByRole('button', { name: 'Prices in euros, no cents' })).toBeVisible();
});

it('forgets a line, and takes that back', async () => {
  render(<Example start={two} />);
  await userEvent.click(screen.getByRole('button', { name: 'Forget: Prices in euros' }));
  expect(screen.getByText('1 thing')).toBeVisible();
  const undo = screen.getByRole('button', { name: 'Undo' });
  await waitFor(() => expect(undo).toHaveFocus());
  await userEvent.keyboard('{Enter}');
  expect(screen.getByText('2 things')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
});

it('learns something from you, also when it knows nothing yet', async () => {
  render(<Example start={[]} />);
  expect(screen.getByText('Nothing yet')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Add something' }));
  await userEvent.keyboard('I am in Oslo{Enter}');
  expect(await screen.findByRole('button', { name: 'I am in Oslo' })).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Add something' }));
  await userEvent.keyboard('{Escape}');
  expect(screen.getByText('1 thing')).toBeVisible();
});
