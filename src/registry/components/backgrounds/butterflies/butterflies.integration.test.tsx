import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { Butterflies } from './butterflies.component';

it('lies behind its content and passes everything on', async () => {
  const { container, rerender, unmount } = render(
    <Butterflies className="h-60" id="hero" data-testid="root">
      <h2>Launch day</h2>
    </Butterflies>,
  );
  const root = screen.getByTestId('root');
  expect(root).toContainElement(screen.getByRole('heading', { name: 'Launch day' }));
  expect(root).toHaveClass('h-60');
  expect(root).toHaveAttribute('id', 'hero');
  expect((await axe.run(container)).violations).toEqual([]);
  rerender(<Butterflies count={2} calm={2} data-testid="root" />);
  expect(screen.getByTestId('root')).toBeInTheDocument();
  expect(unmount).not.toThrow();
});
