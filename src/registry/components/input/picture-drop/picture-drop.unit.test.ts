import { expect, it } from 'vitest';
import { chance, turn } from './picture-drop.arrivals';
import { cover, problemOf } from './picture-drop.file';
import { isInside, settle } from './picture-drop.pixels';

it('takes pictures up to the limit, and says what is wrong with others', () => {
  expect(problemOf({ type: 'image/png', size: 5_000_000 }, 5_000_000)).toBeNull();
  expect(problemOf({ type: 'image/png', size: 5_000_001 }, 5_000_000)).toMatch(/up to 5 MB/);
  expect(problemOf({ type: 'application/pdf', size: 1 }, 5_000_000)).toMatch(/not a picture/);
});

it('cuts a picture from its middle, without stretching it', () => {
  expect(cover(200, 100, 50, 50)).toEqual({ x: 50, y: 0, width: 100, height: 100 });
  expect(cover(100, 300, 60, 60)).toEqual({ x: 0, y: 100, width: 100, height: 100 });
});

it('lets every part wait for its turn, and all of them arrive', () => {
  expect(turn(0.3, 1, 0.6)).toBe(0);
  expect(turn(0.3, 0, 0.6)).toBeGreaterThan(0.5);
  expect(turn(1, 1, 0.6)).toBe(1);
  expect(chance(12)).toBe(chance(12));
});

it('brings every grain to its place, and keeps the corners round', () => {
  expect(settle(0)).toBe(0);
  expect(settle(1)).toBe(1);
  expect(isInside(0, 0, 100, 60, 18)).toBe(false);
  expect(isInside(6, 6, 100, 60, 18)).toBe(true);
  expect(isInside(50, 0, 100, 60, 18)).toBe(true);
  expect(isInside(99, 59, 100, 60, 0)).toBe(true);
});
