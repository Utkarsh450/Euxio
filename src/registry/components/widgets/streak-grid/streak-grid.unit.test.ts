import { expect, it } from 'vitest';
import { levelOf, streakOf } from './streak-grid.logic';

it.each([
  [[0, 3, 1, 2], 3],
  [[1, 0, 4, 0], 1],
  [[2, 2], 2],
  [[0, 0], 0],
  [[], 0],
])('counts the streak in %j as %i', (days, streak) => {
  expect(streakOf(days)).toBe(streak);
});

it('has four strengths, and one for nothing', () => {
  expect([0, 1, 4, 6, 8].map((count) => levelOf(count, 8))).toEqual([0, 1, 2, 3, 4]);
});
