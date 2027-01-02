import { expect, it } from 'vitest';
import { groundAt, LIGHT, SEA, settle, signs } from './pixel-year.land';
import { course, island, nearTo, palettes, through } from './pixel-year.months';

it('knows twelve of everything', () => {
  for (const list of [island, palettes, signs, ...Object.values(course)])
    expect(list).toHaveLength(12);
  for (const sign of signs) expect(sign).toMatch(/^[.#]{81}$/);
});

it('goes around the turn of the year without a jump', () => {
  expect(nearTo(11.5, 0)).toBeCloseTo(0.5);
  expect(nearTo(0, 11, 2)).toBeCloseTo(0.5);
  expect(nearTo(6, 0)).toBe(0);
  for (const values of Object.values(course)) {
    expect(through(values, 11.999)).toBeCloseTo(values[0], 2);
    expect(through(values, 4)).toBe(values[4]);
  }
});

it('builds on dry land', () => {
  const { houses, trees } = settle();
  expect(houses).toHaveLength(4);
  expect(trees.length).toBeGreaterThan(40);
  for (const { x, y } of [...houses, ...trees]) {
    expect(groundAt(x)).toBeLessThan(SEA);
    expect(y).toBeLessThanOrEqual(SEA + 2);
  }
  expect(groundAt(LIGHT.x)).toBeLessThan(SEA - 25);
});
