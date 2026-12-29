import { expect, it } from 'vitest';
import { DROP, dropPlace, dropProgress, nextProgress, PICTURE } from './share-drops.melt';

it('starts inside the picture and ends below it', () => {
  for (const index of [0, 2, 4]) {
    const start = dropPlace(0, index, 5);
    expect(Math.abs(start.x) + DROP / 2).toBeLessThanOrEqual(PICTURE.width / 2);
    expect(start.y).toBeLessThan(0);
    expect(dropPlace(1, index, 5).y).toBeCloseTo(40);
  }
});

it('ends in a row, evenly around the middle', () => {
  const row = [0, 1, 2].map((index) => dropPlace(1, index, 3).x);
  expect(row).toEqual([-60, 0, 60]);
});

it('lets one drop go after the other', () => {
  expect(dropProgress(0.2, 0, 5)).toBeGreaterThan(dropProgress(0.2, 1, 5));
  expect(dropProgress(0.2, 4, 5)).toBeCloseTo(0);
});

it('never jumps on its way', () => {
  const steps = Array.from({ length: 101 }, (_, step) => dropPlace(step / 100, 1, 5).y);
  const largest = Math.max(...steps.slice(1).map((y, index) => Math.abs(y - (steps[index] ?? 0))));
  expect(largest).toBeLessThan(6);
});

it('goes on where it was after a hiccup, and stops exactly at both ends', () => {
  expect(nextProgress(0.2, true, 0.6)).toBeLessThan(0.25);
  expect(nextProgress(0.2, false, 0.6)).toBeGreaterThan(0.13);
  expect(nextProgress(0.99, true, 0.04)).toBe(1);
  expect(nextProgress(0.01, false, 0.04)).toBe(0);
});
