import { expect, it } from 'vitest';
import { joinDrops, newDrop, runDrop } from './foggy-window.drops';

it('runs down, gets smaller, and is gone at the end', () => {
  const drop = newDrop(100, 0, 6);
  let there = true;
  let last = drop.y;
  let seconds = 0;
  for (; there && seconds < 60; seconds += 1 / 60) {
    there = runDrop(drop, 400, 1 / 60, () => 0.5);
    expect(drop.y).toBeGreaterThanOrEqual(last);
    last = drop.y;
  }
  expect(there).toBe(false);
  expect(drop.radius).toBeLessThan(6);
  expect(drop.y).toBeGreaterThan(300);
  expect(Math.abs(drop.x - 100)).toBeLessThan(30);
});

it('sticks for a moment now and then', () => {
  const drop = newDrop(100, 0, 6);
  for (let frame = 0; frame < 60; frame += 1) runDrop(drop, 400, 1 / 60, () => 0.5);
  runDrop(drop, 400, 1 / 60, () => 0);
  expect(drop.stuck).toBeGreaterThan(0);
  const { y } = drop;
  for (let frame = 0; frame < 4; frame += 1) runDrop(drop, 400, 1 / 60, () => 0.5);
  expect(drop.y - y).toBeLessThan(drop.radius * 34 * (4 / 60));
});

it('makes one larger drop of two that meet', () => {
  const [joined, ...others] = joinDrops([
    newDrop(10, 10, 4),
    newDrop(12, 14, 4),
    newDrop(90, 10, 4),
  ]);
  expect(others).toHaveLength(1);
  expect(joined?.y).toBe(14);
  expect(joined?.radius).toBeCloseTo(4 * Math.cbrt(2));
});
