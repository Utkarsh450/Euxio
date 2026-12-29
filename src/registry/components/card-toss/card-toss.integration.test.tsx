import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { CardToss } from './card-toss.component';

const cards = ['Red', 'Green', 'Blue'].map((label) => ({
  id: label,
  label,
  src: `/${label}.webp`,
}));

it('moves cards with the keyboard and says where they are', async () => {
  const onChange = vi.fn<(moved: number) => void>();
  const { container } = render(<CardToss label="Colors" cards={cards} onChange={onChange} />);
  const slider = screen.getByRole('slider', { name: 'Colors' });
  expect(slider).toHaveAttribute('aria-valuetext', '0 of 3 moved');
  await userEvent.tab();
  await userEvent.keyboard('{ArrowLeft}');
  expect(onChange).not.toHaveBeenCalled();
  await userEvent.keyboard('{ArrowRight}{ArrowRight}');
  expect(slider).toHaveAttribute('aria-valuetext', '2 of 3 moved, Green on top');
  await userEvent.keyboard('{End}{ArrowRight}{Home}');
  expect(onChange.mock.calls.flat()).toEqual([1, 2, 3, 0]);
  expect((await axe.run(container)).violations).toEqual([]);
});
