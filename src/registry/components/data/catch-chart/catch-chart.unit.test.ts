import { expect, it } from 'vitest';
import { countsOf, isInside, scaleOf, stack, ticksOf } from './catch-chart.layout';

const pointOf = (id: number, team: string) => ({ id: String(id), x: id, y: id, groups: { team } });

it('knows what is inside a loop, also a bent one', () => {
  const bent = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
    { x: 5, y: 3 },
    { x: 0, y: 10 },
  ];
  expect(isInside(bent, { x: 2, y: 2 })).toBe(true);
  expect(isInside(bent, { x: 5, y: 8 })).toBe(false);
  expect(isInside(bent, { x: 12, y: 2 })).toBe(false);
});

it('counts the largest first, and puts the small ones together', () => {
  const points = ['a', 'a', 'a', 'b', 'b', 'c', 'd', 'e', 'f', 'g'].map((team, id) =>
    pointOf(id, team),
  );
  const counts = countsOf(points, 'team');
  expect(counts).toHaveLength(6);
  expect(counts[0]).toEqual(['a', 3]);
  expect(counts.at(-1)).toEqual(['Other', 2]);
});

it('gives every dot a place of its own, inside the room', () => {
  const area = { left: 10, top: 5, width: 300, height: 120 };
  const points = Array.from({ length: 700 }, (_, id) => pointOf(id, id % 5 === 0 ? 'x' : 'y'));
  const { spots } = stack(points, 'team', area);
  const places = new Set([...spots.values()].map(({ x, y }) => `${x.toFixed(2)},${y.toFixed(2)}`));
  expect(places.size).toBe(700);
  for (const { x, y } of spots.values()) {
    expect(x).toBeGreaterThan(10);
    expect(x).toBeLessThan(310);
    expect(y).toBeGreaterThan(4);
    expect(y).toBeLessThan(125);
  }
});

it('has round steps, and survives a single value or none', () => {
  expect(ticksOf(0, 40, 4)).toEqual([0, 10, 20, 30, 40]);
  expect(ticksOf(3, 3, 4)).toEqual([3]);
  expect(Number.isFinite(scaleOf([5], 0, 100).at(5))).toBe(true);
  expect(scaleOf([], 0, 100).at(0.5)).toBe(50);
});
