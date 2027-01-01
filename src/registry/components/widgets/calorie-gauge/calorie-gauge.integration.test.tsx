import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { CalorieGauge } from './calorie-gauge.component';

it('says the number and what it means', async () => {
  const { container } = render(
    <CalorieGauge label="kcal burned" icon={<svg />} value={1258} goal={1600} />,
  );
  expect(screen.getByText('1,258')).toBeInTheDocument();
  expect(screen.getByRole('article', { name: 'kcal burned' })).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);
});
