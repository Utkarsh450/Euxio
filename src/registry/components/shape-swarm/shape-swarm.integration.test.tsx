import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { ShapeSwarm } from './shape-swarm.component';

it('says what it shows, or is decoration', async () => {
  const { container, rerender } = render(<ShapeSwarm shape="heart" label="A heart" id="swarm" />);
  expect(screen.getByRole('img', { name: 'A heart' })).toHaveAttribute('id', 'swarm');
  expect((await axe.run(container)).violations).toEqual([]);
  rerender(<ShapeSwarm shape="planet" />);
  expect(screen.queryByRole('img')).toBeNull();
});
