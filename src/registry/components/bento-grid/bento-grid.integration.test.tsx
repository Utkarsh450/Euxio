import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { BentoGrid } from './bento-grid.component';

const tiles = [
  { id: 'a', title: 'Walk', text: 'Start early.' },
  { id: 'b', title: 'Bread', text: 'Sold out by eight.' },
  { id: 'c', title: 'Moon' },
];

const tile = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) });

it('keeps exactly one tile large, with the keyboard too', async () => {
  const user = userEvent.setup();
  const onOpenChange = vi.fn<(id: string) => void>();
  const { container } = render(<BentoGrid tiles={tiles} onOpenChange={onOpenChange} />);
  expect(tile('Walk')).toHaveAttribute('aria-expanded', 'true');
  expect(tile('Walk')).toHaveAccessibleName('Walk Start early.');
  await user.click(tile('Walk'));
  expect(onOpenChange).not.toHaveBeenCalled();
  tile('Bread').focus();
  await user.keyboard('{Enter}');
  expect(onOpenChange).toHaveBeenCalledExactlyOnceWith('b');
  expect(tile('Walk')).toHaveAttribute('aria-expanded', 'false');
  expect(tile('Walk')).toHaveAccessibleName('Walk');
  expect(tile('Bread')).toHaveAttribute('aria-expanded', 'true');
  expect((await axe.run(container)).violations).toEqual([]);
});

it('leaves the choice to you when you pass it', async () => {
  render(<BentoGrid tiles={tiles} openId="c" />);
  await userEvent.click(tile('Walk'));
  expect(tile('Moon')).toHaveAttribute('aria-expanded', 'true');
});
