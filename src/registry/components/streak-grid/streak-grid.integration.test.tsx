import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { StreakGrid } from './streak-grid.component';

it('counts the streak and everything done', async () => {
  const { container, rerender } = render(
    <StreakGrid label="Streak" unit="commits" days={[14, 0, 2, 3]} />,
  );
  expect(screen.getByText('2 days')).toBeInTheDocument();
  expect(screen.getByText('19')).toBeInTheDocument();
  expect(container.querySelectorAll('[data-day]')).toHaveLength(4);
  rerender(<StreakGrid label="Streak" unit="commits" days={[14, 0, 2, 5]} />);
  expect(screen.getByText('21')).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);
});
