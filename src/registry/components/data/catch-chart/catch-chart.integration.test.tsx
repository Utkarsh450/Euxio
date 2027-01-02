import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { CatchChart } from './catch-chart.component';

it('says what it shows and how to use it without a pointer', async () => {
  const points = [{ id: '1', x: 1, y: 2, groups: { team: 'Red' } }];
  const { container } = render(
    <CatchChart
      title="Scores"
      noun={['game', 'games']}
      points={points}
      views={[{ key: 'team', name: 'Team' }]}
      xLabel="round"
      yLabel="score"
    />,
  );
  expect((await axe.run(container)).violations).toEqual([]);
  const plot = screen.getByRole('button', { name: 'Scores, 1 games' });
  expect(plot).toHaveAccessibleDescription(/Arrow keys move a frame/);
  expect(screen.queryByRole('button', { name: 'Put back' })).toBeNull();
});
