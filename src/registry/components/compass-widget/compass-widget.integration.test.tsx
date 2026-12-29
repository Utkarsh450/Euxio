import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { CompassWidget } from './compass-widget.component';

it('says the direction in words and degrees', async () => {
  const { container, rerender } = render(<CompassWidget heading={92} />);
  expect(screen.getByText('92°')).toBeInTheDocument();
  expect(screen.getByText('E', { selector: 'span' })).toBeInTheDocument();
  rerender(<CompassWidget heading={-45} />);
  expect(screen.getByText('315°')).toBeInTheDocument();
  expect(screen.getByText('NW')).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);
});
