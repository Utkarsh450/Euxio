import { expect, it } from 'vitest';
import { fly, newRibbon, stripsOf, wander } from './silk-ribbons.motion';

const run = (ribbon: ReturnType<typeof newRibbon>, seconds: number) => {
  for (let time = 0; time < seconds; time += 1 / 60) fly(ribbon, { x: 300, y: 100 }, 1 / 60, 9);
};

it('reaches the hand, and its points never tear apart', () => {
  const ribbon = newRibbon({ x: 0, y: 0 }, 1);
  run(ribbon, 3);
  expect(ribbon.points[0]?.x).toBeCloseTo(300, 0);
  expect(ribbon.points[0]?.y).toBeCloseTo(100, 0);
  for (const [at, point] of ribbon.points.slice(1).entries()) {
    const before = ribbon.points[at] ?? point;
    expect(Math.hypot(point.x - before.x, point.y - before.y)).toBeLessThan(9.01);
  }
});

it('hangs still in the end', () => {
  const ribbon = newRibbon({ x: 0, y: 0 }, 0);
  run(ribbon, 90);
  const end = { ...ribbon.points.at(-1) };
  run(ribbon, 1);
  expect(ribbon.points.at(-1)?.y).toBeCloseTo(end.y ?? 0, 0);
  expect(end.y).toBeGreaterThan(200);
});

it('is never wider than it should be, and stays inside when it wanders', () => {
  const ribbon = newRibbon({ x: 0, y: 0 }, 2);
  run(ribbon, 0.5);
  for (const { left, right } of stripsOf(ribbon, 40, 3)) {
    expect(Math.hypot(left.x - right.x, left.y - right.y)).toBeLessThanOrEqual(40.01);
  }
  for (let time = 0; time < 60; time += 1) {
    const { x, y } = wander(3, time, 400, 200);
    expect(x).toBeGreaterThan(0);
    expect(x).toBeLessThan(400);
    expect(y).toBeGreaterThan(0);
    expect(y).toBeLessThan(200);
  }
});
