import { expect, it } from 'vitest';
import { isMilestone } from './stat-pill.logic';

it('celebrates round numbers, but not nothing', () => {
  expect([0, 7, 10, 40].map((value) => isMilestone(value))).toEqual([false, false, true, true]);
  expect(isMilestone(500, 1000)).toBe(false);
});
