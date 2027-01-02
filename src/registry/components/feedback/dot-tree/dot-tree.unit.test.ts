import { expect, it } from 'vitest';
import { growTree, sizeAt } from './dot-tree.growth';

it('grows the same tree for the same seed', () => {
  expect(growTree(3)).toEqual(growTree(3));
  expect(growTree(3)).not.toEqual(growTree(4));
});

it('is complete at 1, stands on the ground and fits, for every seed of the demo', () => {
  for (let seed = 1; seed <= 12; seed += 1) {
    const points = growTree(seed);
    expect(points.filter(({ isLeaf }) => isLeaf).length).toBeGreaterThan(500);
    for (const { x, y, born } of points) {
      expect(born).toBeGreaterThanOrEqual(0);
      expect(born).toBeLessThan(1);
      expect(Math.abs(x)).toBeLessThan(0.75);
      expect(y).toBeLessThan(1.12);
      expect(y).toBeGreaterThan(-0.05);
    }
  }
});

it('begins small', () => {
  expect(sizeAt(0)).toBeLessThan(0.4);
  expect(sizeAt(1)).toBe(1);
});
