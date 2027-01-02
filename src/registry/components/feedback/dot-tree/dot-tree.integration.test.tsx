import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { DotTree } from './dot-tree.component';

it('is a progress bar that says how far it is', async () => {
  const { container, rerender } = render(<DotTree value={0.35} label="Savings" />);
  const bar = screen.getByRole('progressbar', { name: 'Savings' });
  expect(bar).toHaveAttribute('value', '35');
  expect((await axe.run(container)).violations).toEqual([]);
  rerender(<DotTree value={1.4} label="Savings" />);
  expect(bar).toHaveAttribute('value', '100');
});
