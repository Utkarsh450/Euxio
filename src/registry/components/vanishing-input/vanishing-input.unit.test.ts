import { expect, it } from 'vitest';
import { DUST_SECONDS, grainAt, grainsFrom } from './vanishing-input.dust';

/** A picture 4 wide and 2 high. The first and last point of the first line are visible. */
function picture() {
  const data = new Uint8ClampedArray(4 * 2 * 4);
  data[3] = 255;
  data[3 * 4 + 3] = 255;
  return data;
}

it('makes one grain for each visible point', () => {
  const grains = grainsFrom(picture(), 4, 1, () => 0.5);
  expect(grains.map(({ x, y }) => [x, y])).toEqual([
    [0, 0],
    [3, 0],
  ]);
});

it('lets the right side go first', () => {
  const [left, right] = grainsFrom(picture(), 4, 1, () => 0.5);
  expect(right?.delay).toBe(0);
  expect(left?.delay).toBeGreaterThan(0);
});

it('starts exactly on the letters and is gone at the end', () => {
  for (const grain of grainsFrom(picture(), 4, 1, () => 0.9)) {
    expect(grainAt(grain, 0)).toEqual({ x: grain.x, y: grain.y, opacity: 1 });
    expect(grainAt(grain, DUST_SECONDS).opacity).toBeCloseTo(0);
  }
});

it('accepts an empty picture', () => {
  expect(grainsFrom(new Uint8ClampedArray(), 0, 1, Math.random)).toEqual([]);
});
