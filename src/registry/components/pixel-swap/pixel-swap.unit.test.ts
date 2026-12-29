import { expect, it } from 'vitest';
import { isCovered, layTiles } from './pixel-swap.tiles';
import { createTrail } from './pixel-swap.trail';

const covered = (tiles: ReturnType<typeof layTiles>, progress: number) =>
  tiles.turns.reduce((sum, turn) => sum + Number(isCovered(turn, progress)), 0);

it('covers nothing at both ends and everything halfway', () => {
  const tiles = layTiles(10, 4 / 3, { x: 0.2, y: 0.9 });
  expect(tiles.rows).toBe(8);
  expect(covered(tiles, 0)).toBe(0);
  expect(covered(tiles, 0.5)).toBe(80);
  expect(covered(tiles, 0.5001)).toBeGreaterThanOrEqual(79);
  expect(covered(tiles, 1)).toBe(0);
});

it('spreads from where you point', () => {
  const { turns } = layTiles(12, 1, { x: 0, y: 0 });
  expect(turns[0]).toBeLessThan(turns.at(-1) ?? 0);
  const other = layTiles(12, 1, { x: 1, y: 1 }).turns;
  expect(other[0]).toBeGreaterThan(other.at(-1) ?? 1);
});

it('accepts a strange shape', () => {
  expect(layTiles(4, 0, { x: 0.5, y: 0.5 }).rows).toBe(400);
  expect(layTiles(1, 100, { x: 0.5, y: 0.5 }).turns).toHaveLength(1);
});

it('leaves a trail without gaps, only on the card, that fades', () => {
  const trail = createTrail();
  trail.mark(0, 0, 4, 2);
  trail.mark(3, 0, 4, 2);
  expect([...trail.left.keys()]).toEqual([0, 1, 2, 3]);
  trail.mark(9, 0, 4, 2);
  expect(trail.left.size).toBe(4);
  expect(trail.fade(0.1)).toBe(true);
  expect(trail.left.get(0)).toBeLessThan(1);
  trail.lift();
  trail.mark(1, 1, 4, 2);
  expect(trail.left.size).toBe(5);
  expect(trail.fade(1)).toBe(false);
});
