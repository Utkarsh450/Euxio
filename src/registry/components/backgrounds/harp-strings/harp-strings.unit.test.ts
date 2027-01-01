import { expect, it } from 'vitest';
import { bent, holdAt, overtonesOf, passed, strengthOf, swung } from './harp-strings.motion';

it('bends to a corner under the finger, and never at the ends', () => {
  expect(bent(0, 0.3, 20)).toBe(0);
  expect(bent(0.3, 0.3, 20)).toBeCloseTo(20);
  expect(bent(1, 0.3, 20)).toBe(0);
  expect(holdAt(-3)).toBeGreaterThan(0);
  expect(holdAt(7)).toBeLessThan(1);
});

it('starts swinging about where it was let go, then fades', () => {
  const swing = { at: 0.4, size: 30, time: 0 };
  expect(Math.abs(swung(0.4, overtonesOf(swing)) - 30)).toBeLessThan(5);
  expect(swung(0, overtonesOf(swing))).toBe(0);
  expect(strengthOf({ ...swing, time: 5 })).toBeLessThan(0.25);
  expect(overtonesOf({ ...swing, time: -1 })).toEqual([]);
});

it('misses no string, however fast the pointer goes, in both directions', () => {
  expect(passed(0, 100, 4, 100)).toEqual([0, 1, 2, 3]);
  expect(passed(60, 10, 4, 100)).toEqual([0, 1]);
  expect(passed(20, 20, 4, 100)).toEqual([]);
});
