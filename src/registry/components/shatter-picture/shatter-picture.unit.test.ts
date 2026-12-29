import { expect, it } from 'vitest';
import { crack, fallShard, mendShard, throwShards, type Spot } from './shatter-picture.shards';

const size = { width: 300, height: 200 };
const area = (corners: readonly Spot[]) =>
  Math.abs(
    corners.reduce((sum, { x, y }, at) => {
      const next = corners[(at + 1) % corners.length] ?? { x, y };
      return sum + x * next.y - next.x * y;
    }, 0) / 2,
  );

it('covers the whole picture with pieces, wherever it is hit', () => {
  for (const hit of [
    { x: 150, y: 100 },
    { x: 5, y: 190 },
    { x: 300, y: 0 },
  ]) {
    const shards = crack(size, hit, () => 0.5);
    expect(shards.length).toBeGreaterThan(12);
    const sum = shards.reduce((all, { corners }) => all + area(corners), 0);
    expect(sum).toBeCloseTo(size.width * size.height, 0);
    for (const { x, y } of shards.flatMap(({ corners }) => corners)) {
      expect(x).toBeGreaterThanOrEqual(-0.001);
      expect(x).toBeLessThanOrEqual(300.001);
      expect(y).toBeGreaterThanOrEqual(-0.001);
      expect(y).toBeLessThanOrEqual(200.001);
    }
  }
});

it('falls apart, and every piece finds its place again', () => {
  const hit = { x: 150, y: 100 };
  const shards = crack(size, hit, Math.random);
  throwShards(shards, hit, size, 1, Math.random);
  for (let time = 0; time < 1; time += 1 / 60) for (const shard of shards) fallShard(shard, 1 / 60);
  const way = shards.reduce((sum, { x, y }) => sum + Math.hypot(x, y), 0) / shards.length;
  expect(way).toBeGreaterThan(120);
  let frames = 0;
  while (shards.map((shard) => mendShard(shard, 1 / 60)).includes(true) && frames < 600) {
    frames += 1;
  }
  expect(frames).toBeLessThan(150);
  for (const { x, y, angle } of shards) {
    expect(Math.hypot(x, y)).toBeLessThan(0.5);
    expect(Math.abs(angle)).toBeLessThan(0.01);
  }
});
