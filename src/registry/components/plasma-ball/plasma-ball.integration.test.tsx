import { render } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { PlasmaBall } from './plasma-ball.component';

it('is decoration that keeps what you give it', async () => {
  const { container, rerender } = render(<PlasmaBall id="ball" className="w-60" bolts={99} />);
  expect(container.firstChild).toHaveAttribute('id', 'ball');
  expect(container.firstChild).toHaveClass('w-60', 'aspect-square');
  rerender(<PlasmaBall aria-hidden />);
  expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  expect((await axe.run(container)).violations).toEqual([]);
});
