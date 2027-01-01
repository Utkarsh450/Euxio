import { expect, it } from 'vitest';
import { ease, gapAt, settle } from './zipper-reveal.motion';

it('is closed below the slider and wider the higher you look', () => {
  expect(gapAt(0, 0, 0)).toBe(0);
  expect(gapAt(0.5, 0, 0.5)).toBe(0);
  expect(gapAt(0.5, 0, 0.9)).toBe(0);
  expect(gapAt(0.5, 0, 0.3)).toBeGreaterThan(0);
  expect(gapAt(0.5, 0, 0)).toBeGreaterThan(gapAt(0.5, 0, 0.3));
  // Fully open, nothing is left of the cloth.
  for (const height of [0, 0.5, 1]) expect(gapAt(1, 1, height)).toBeGreaterThan(1.1);
});

it('arrives without passing the goal', () => {
  let place = 0;
  let frames = 0;
  while (place !== 1 && frames < 600) {
    const next = ease(place, 1, 9, 1 / 60);
    expect(next).toBeGreaterThan(place);
    expect(next).toBeLessThanOrEqual(1);
    place = next;
    frames += 1;
  }
  expect(frames).toBeLessThan(90);
});

it('stays where it is left, unless it is almost open', () => {
  expect(settle(-0.2)).toBe(0);
  expect(settle(0.5)).toBe(0.5);
  expect(settle(0.85)).toBe(1);
});
