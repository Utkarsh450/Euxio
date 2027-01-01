import { expect, it } from 'vitest';
import { bendAt, placeOf, reachOf, within } from './bent-wall.geometry';

const tile = { width: 100, height: 80 };
const wall = { count: 6, columns: 3, gap: 20 };

it('lays the tiles around the middle of the wall', () => {
  expect(placeOf(0, wall, tile)).toEqual({ x: -120, y: -50 });
  expect(placeOf(4, wall, tile)).toEqual({ x: 0, y: 50 });
});

it('centers a last row that is not full', () => {
  expect(placeOf(3, { ...wall, count: 4 }, tile)).toEqual({ x: 0, y: 50 });
  expect(placeOf(0, { ...wall, count: 1 }, tile)).toEqual({ x: 0, y: 0 });
});

it('lets the view reach the outer tiles, and no further', () => {
  const places = [0, 1, 2, 3, 4, 5].map((index) => placeOf(index, wall, tile));
  expect(reachOf(places, tile, { width: 200, height: 100 })).toEqual({ x: 95, y: 60 });
  // Everything is in sight already.
  expect(reachOf(places, tile, { width: 900, height: 900 })).toEqual({ x: 0, y: 0 });
  expect(within(500, 120)).toBe(120);
  expect(reachOf([], tile, { width: 900, height: 900 })).toEqual({ x: 0, y: 0 });
});

it('is flat in the middle and turns to you at the edges', () => {
  expect(Math.abs(bendAt(0, 0, 1).turnY)).toBe(0);
  expect(bendAt(-1, 0, 1).turnY).toBeGreaterThan(0);
  expect(bendAt(1, 0, 1).turnY).toBeLessThan(0);
  expect(bendAt(1, 1, 1).deep).toBeGreaterThan(bendAt(1, 0, 1).deep);
  expect(bendAt(1, 1, 0).deep).toBe(0);
});
