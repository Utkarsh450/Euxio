import { expect, it } from 'vitest';
import { BIG, REST, restingPlace, sizeAt } from './dock.size';

it('spreads the icons evenly around the middle', () => {
  expect([0, 1, 2].map((index) => restingPlace(index, 3))).toEqual([-52, 0, 52]);
  expect(restingPlace(0, 1)).toBe(0);
});

it('is biggest under the pointer and normal far away', () => {
  expect(sizeAt(0)).toBe(BIG);
  expect(sizeAt(130)).toBe(REST);
  expect(sizeAt(Number.POSITIVE_INFINITY)).toBe(REST);
  expect(sizeAt(-40)).toBe(sizeAt(40));
});

it('only shrinks as the pointer moves away, without a jump', () => {
  const sizes = Array.from({ length: 150 }, (_, distance) => sizeAt(distance));
  sizes.slice(1).forEach((size, index) => {
    const step = (sizes[index] ?? 0) - size;
    expect(step).toBeGreaterThanOrEqual(0);
    expect(step).toBeLessThan(1);
  });
});
