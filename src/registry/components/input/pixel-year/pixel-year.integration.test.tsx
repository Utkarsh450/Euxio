import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { PixelYear } from './pixel-year.component';

it('is a slider that says each month in words', async () => {
  const onValueChange = vi.fn<(month: number) => void>();
  const { container } = render(<PixelYear defaultValue={0} onValueChange={onValueChange} />);
  expect((await axe.run(container)).violations).toEqual([]);
  const slider = screen.getByRole('slider', { name: 'Month' });
  expect(slider).toHaveAttribute('aria-valuetext', expect.stringMatching(/^January, −4°/));
  fireEvent.change(slider, { target: { value: '9' } });
  fireEvent.change(slider, { target: { value: '9' } });
  expect(onValueChange.mock.calls).toEqual([[9]]);
  expect(slider).toHaveAttribute('aria-valuetext', expect.stringMatching(/^October, 12°/));
});

it('leaves a given value to its owner', () => {
  const onValueChange = vi.fn<(month: number) => void>();
  render(<PixelYear value={5} onValueChange={onValueChange} />);
  const slider = screen.getByRole('slider');
  fireEvent.change(slider, { target: { value: '6' } });
  expect(onValueChange).toHaveBeenCalledWith(6);
  expect(slider).toHaveValue('5');
});
