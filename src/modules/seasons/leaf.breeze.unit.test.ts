import { expect, it } from 'vitest';
import { breathe, breezeAt } from './leaf.breeze';
import { createFall, distanceLook, sink, thrownLeaf } from './leaf.fall';

const times = Array.from({ length: 3600 }, (_, step) => step / 60);
/** When the first gust arrives at this place. */
const first = (x: number) => times.find((time) => breezeAt(x, time) > 0) ?? Infinity;

it('is calm most of the time, and never starts suddenly', () => {
  const wind = times.map((time) => breezeAt(0.5, time));
  const calm = wind.filter((strength) => strength === 0).length / wind.length;
  expect(calm).toBeGreaterThan(0.7);
  expect(Math.max(...wind)).toBeGreaterThan(0.6);
  expect(Math.max(...wind)).toBeLessThanOrEqual(1);
  const changes = wind.slice(1).map((strength, at) => Math.abs(strength - (wind[at] ?? 0)));
  expect(Math.max(...changes)).toBeLessThan(0.05);
});

it('reaches the left side first', () => {
  expect(first(0)).toBeLessThan(first(0.5));
  expect(first(0.5)).toBeLessThan(first(1));
});

it('carries a leaf along gently and lets it rest again', () => {
  const leaf = { ...thrownLeaf({ x: 0.2, y: 0, vx: 0, vy: 0 }, () => 0.5), once: false, whirl: 0 };
  const speeds = times.slice(0, 600).map((time) => {
    breathe(leaf, time, 1 / 60);
    sink(leaf, 1 / 60, { width: 1440, height: 800 }, () => 0.5);
    return leaf.vx;
  });
  expect(Math.max(...speeds)).toBeGreaterThan(50);
  expect(Math.max(...speeds)).toBeLessThan(260);
  expect(leaf.vx).toBeLessThan(5);
});

it('draws close leaves larger, clearer and in front', () => {
  const [far, close] = [distanceLook(0.1), distanceLook(0.95)];
  expect(close.block).toBeGreaterThan(far.block);
  expect(close.clear).toBeGreaterThan(far.clear * 2);
  expect(close.clear).toBeLessThanOrEqual(1);
  const depths = createFall({ width: 1400, height: 800 }, 0.2, Math.random).map(
    (leaf) => leaf.depth,
  );
  expect(depths).toEqual(depths.toSorted((a, b) => a - b));
});
