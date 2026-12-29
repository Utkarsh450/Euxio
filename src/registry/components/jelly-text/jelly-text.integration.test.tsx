import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { JellyText } from './jelly-text.component';

it('is read as one text, and keeps your color unless you give others', async () => {
  const { container, rerender, unmount } = render(<JellyText text="Hi you" id="jelly" />);
  expect(screen.getByText('Hi you')).toBeInTheDocument();
  expect(container.firstChild).toHaveAttribute('id', 'jelly');
  const letters = () => [...container.querySelectorAll('[data-jelly]')];
  expect(letters().map(({ textContent }) => textContent)).toEqual(['H', 'i', 'y', 'o', 'u']);
  expect(letters()[0]).not.toHaveClass('text-transparent');
  rerender(<JellyText text="Hi you" colors={['red', 'blue']} />);
  expect(letters()[0]).toHaveClass('text-transparent');
  expect((await axe.run(container)).violations).toEqual([]);
  expect(unmount).not.toThrow();
});
