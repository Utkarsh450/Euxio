import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { TrendWidget } from './trend-widget.component';

it('says where it goes in words, not only in color', async () => {
  const { container, rerender } = render(
    <TrendWidget label="Performance" period="This week" history={[50, 65]} />,
  );
  expect(screen.getByText('Up 15 points')).toBeInTheDocument();
  expect(container.querySelector('[data-way]')).toHaveAttribute('data-way', 'up');
  rerender(<TrendWidget label="Performance" period="This week" history={[65, 40]} />);
  expect(screen.getByText('Down 25 points')).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);
});
