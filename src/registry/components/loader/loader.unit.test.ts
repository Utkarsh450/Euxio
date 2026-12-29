import { expect, it } from 'vitest';
import { roll, wave } from './loader.motion';

it('starts each shape a little later, and never stops', () => {
  const delays = [0, 1, 2].map((index) => wave(index).delay ?? 0);
  expect(delays).toEqual(delays.toSorted((a, b) => a - b));
  expect(new Set(delays).size).toBe(3);
  expect([wave(0).repeat, roll.repeat]).toEqual([Infinity, Infinity]);
});
