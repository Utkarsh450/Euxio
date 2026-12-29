import { expect, it } from 'vitest';
import { createTaps, TAP_LIFE, TAPS } from './shader.taps';

it('forgets a tap after a while', () => {
  const taps = createTaps();
  expect(taps.age(0.1)).toBe(false);
  taps.add(0.25, -0.5, 1);
  expect(Array.from(taps.list.slice(0, 4))).toEqual([0.25, -0.5, 0, 1]);
  expect(taps.age(1)).toBe(true);
  expect(taps.age(TAP_LIFE)).toBe(false);
});

it('gives up a weak one first when there are too many', () => {
  const taps = createTaps();
  taps.add(1, 1, 1);
  for (let tap = 1; tap < TAPS; tap += 1) taps.add(0, 0, 0.3);
  taps.age(0.1);
  for (let tap = 0; tap < TAPS - 1; tap += 1) taps.add(2, 2, 1);
  expect(Array.from(taps.list.slice(0, 2))).toEqual([1, 1]);
});
