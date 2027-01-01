import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { BentWall } from './bent-wall.component';

const press = vi.fn<() => void>();
const tiles = ['Likes', 'Mail'].map((label) => ({
  id: label,
  label,
  content: (
    <button type="button" onClick={press}>
      Use {label}
    </button>
  ),
}));

it('opens a tile, lets people use it, and goes back to where they were', async () => {
  const onOpenChange = vi.fn<(id: string | null) => void>();
  const { container } = render(
    <BentWall label="Ideas" tiles={tiles} onOpenChange={onOpenChange} className="h-80" />,
  );
  expect(screen.getByRole('region', { name: 'Ideas' })).toHaveClass('h-80');
  expect((await axe.run(container)).violations).toEqual([]);

  await userEvent.click(screen.getByRole('button', { name: 'Open Mail' }));
  expect(onOpenChange).toHaveBeenLastCalledWith('Mail');
  expect(screen.getByRole('button', { name: 'Close Mail' })).toHaveFocus();
  await userEvent.click(screen.getByRole('button', { name: 'Use Mail' }));
  expect(press).toHaveBeenCalledOnce();

  await userEvent.keyboard('{Escape}');
  expect(onOpenChange).toHaveBeenLastCalledWith(null);
  await waitFor(() => expect(screen.getByRole('button', { name: 'Open Mail' })).toHaveFocus());
});

it('closes with its button and with a press beside the tile', async () => {
  render(<BentWall label="Ideas" tiles={tiles} />);
  await userEvent.click(screen.getByRole('button', { name: 'Open Likes' }));
  await userEvent.click(screen.getByRole('button', { name: 'Close Likes' }));
  expect(screen.queryByRole('button', { name: /^Close/ })).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Open Likes' }));
  await userEvent.click(screen.getByRole('region', { name: 'Ideas' }));
  expect(screen.queryByRole('button', { name: /^Close/ })).toBeNull();
});
