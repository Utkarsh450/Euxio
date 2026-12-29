import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { Quicksilver } from './quicksilver.component';

it('lies behind its content and passes everything on', async () => {
  const { container, unmount } = render(
    <Quicksilver className="h-60" id="hero" data-testid="root">
      <h2>Launch day</h2>
    </Quicksilver>,
  );
  const root = screen.getByTestId('root');
  expect(root).toContainElement(screen.getByRole('heading', { name: 'Launch day' }));
  expect(root).toHaveClass('h-60');
  expect(root).toHaveAttribute('id', 'hero');
  expect((await axe.run(container)).violations).toEqual([]);
  expect(unmount).not.toThrow();
});
