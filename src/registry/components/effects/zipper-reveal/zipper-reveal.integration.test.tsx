import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { ZipperReveal } from './zipper-reveal.component';

it('has a named slider, and keeps covered content out of reach', async () => {
  const { container, rerender, unmount } = render(
    <ZipperReveal label="Open the bag" className="h-60" id="bag">
      <a href="/gift">The gift</a>
    </ZipperReveal>,
  );
  const slider = screen.getByRole('slider', { name: 'Open the bag' });
  expect(slider).toHaveAttribute('aria-valuenow', '0');
  expect(slider).toHaveAttribute('tabindex', '0');
  expect(container.firstChild).toHaveClass('h-60');
  expect(container.firstChild).toHaveAttribute('id', 'bag');
  expect(container.querySelector('[data-behind]')).toHaveAttribute('inert');
  expect((await axe.run(container)).violations).toEqual([]);
  rerender(<ZipperReveal color="blue" metal="silver" />);
  expect(screen.getByRole('slider', { name: 'Zipper' })).toBeInTheDocument();
  expect(unmount).not.toThrow();
});
