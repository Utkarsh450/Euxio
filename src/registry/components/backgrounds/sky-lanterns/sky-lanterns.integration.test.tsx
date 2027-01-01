import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { SkyLanterns } from './sky-lanterns.component';

it('lies behind its content and passes everything on', async () => {
  const { container, rerender, unmount } = render(
    <SkyLanterns className="h-60" id="hero" data-testid="root">
      <h2>Launch day</h2>
    </SkyLanterns>,
  );
  const root = screen.getByTestId('root');
  expect(root).toContainElement(screen.getByRole('heading', { name: 'Launch day' }));
  expect(root).toHaveClass('h-60');
  expect(root).toHaveAttribute('id', 'hero');
  expect((await axe.run(container)).violations).toEqual([]);
  rerender(<SkyLanterns count={2} speed={0} data-testid="root" />);
  expect(screen.getByTestId('root')).toBeInTheDocument();
  expect(unmount).not.toThrow();
});
