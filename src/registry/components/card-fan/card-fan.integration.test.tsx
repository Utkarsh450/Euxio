import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { CardFan } from './card-fan.component';

const cards = ['Red', 'Green', 'Blue'].map((label) => ({
  id: label,
  label,
  src: `/${label}.webp`,
}));

it('turns with the arrow keys and a click, and stops at the ends', async () => {
  const onChange = vi.fn<(index: number) => void>();
  const { container } = render(<CardFan label="Colors" cards={cards} onChange={onChange} />);
  await userEvent.tab();
  expect(screen.getByRole('group', { name: 'Red, 1 of 3' })).toHaveFocus();
  await userEvent.keyboard('{ArrowLeft}');
  expect(onChange).not.toHaveBeenCalled();
  await userEvent.keyboard('{ArrowRight}');
  expect(screen.getByRole('group', { name: 'Green, 2 of 3' })).toHaveFocus();
  await userEvent.click(screen.getByRole('button', { name: 'Blue' }));
  expect(onChange).toHaveBeenLastCalledWith(2);
  expect((await axe.run(container)).violations).toEqual([]);
});
