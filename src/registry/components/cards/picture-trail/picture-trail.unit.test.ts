import { expect, it } from 'vitest';
import { stepsBetween, wanderAt } from './picture-trail.path';

it('leaves a photo every so many pixels, and never too many at once', () => {
  expect(stepsBetween({ x: 0, y: 0 }, { x: 40, y: 0 }, 50)).toEqual([]);
  expect(stepsBetween({ x: 0, y: 0 }, { x: 120, y: 0 }, 50)).toEqual([
    { x: 50, y: 0 },
    { x: 100, y: 0 },
  ]);
  const leap = stepsBetween({ x: 0, y: 0 }, { x: 1000, y: 0 }, 50);
  expect(leap).toHaveLength(4);
  expect(leap.at(-1)?.x).toBeCloseTo(1000);
});

it('wanders inside its frame', () => {
  for (let seconds = 0; seconds < 60; seconds += 0.5) {
    const { x, y } = wanderAt(seconds, 400, 200);
    expect(x).toBeGreaterThan(0);
    expect(x).toBeLessThan(400);
    expect(y).toBeGreaterThan(0);
    expect(y).toBeLessThan(200);
  }
});
