import { expect, it, vi } from 'vitest';
import { sink, thrownLeaf } from './leaf.fall';
import { sweep, sweepUp } from './leaf.sweep';
import { openSky, tossLeaves, type Toss } from './leaf.toss';
import { blow, burst, distanceToGust, type Gust } from './leaf.wind';
import { createHeap } from './seasons.heap';

const gust = (change: Partial<Gust> = {}): Gust => ({
  fromX: 100,
  fromY: 100,
  x: 200,
  y: 100,
  vx: 1200,
  vy: 0,
  ...change,
});
const leaf = () => ({ ...thrownLeaf({ x: 0.5, y: 100, vx: 0, vy: 0 }, () => 0.5), once: false });
const size = { width: 400, height: 300 };

it('measures to the whole way of the pointer', () => {
  expect(distanceToGust(150, 130, gust())).toBe(30);
  expect(distanceToGust(240, 130, gust())).toBe(50);
  expect(distanceToGust(103, 104, gust({ x: 100 }))).toBe(5);
});

it('takes a near leaf along, and leaves a far one alone', () => {
  const [near, far] = [leaf(), leaf()];
  blow(near, { x: 150, y: 110 }, gust());
  blow(far, { x: 150, y: 400 }, gust());
  expect(near.vx).toBeGreaterThan(100);
  expect(far).toMatchObject({ vx: 0, vy: 0, whirl: 0 });
});

it('throws leaves away from a click', () => {
  const [left, right] = [leaf(), leaf()];
  burst(left, { x: 50, y: 100 }, 100, 100);
  burst(right, { x: 150, y: 100 }, 100, 100);
  expect(left.vx).toBeLessThan(-100);
  expect(right.vx).toBeGreaterThan(100);
  expect(right.vy).toBeLessThan(0);
});

it('never gets too fast, comes to rest, and stays in the picture', () => {
  const one = leaf();
  for (let step = 0; step < 200; step += 1) blow(one, { x: 150, y: 100 }, gust());
  expect(Math.hypot(one.vx, one.vy)).toBeLessThanOrEqual(621);
  for (let step = 0; step < 300; step += 1) {
    sink(one, 1 / 60, size, () => 0.5);
    expect(one.x).toBeGreaterThanOrEqual(-0.2);
    expect(one.x).toBeLessThanOrEqual(1.2);
  }
  expect(Math.abs(one.vx)).toBeLessThan(1);
});

const pile = (rest: number) => {
  const heap = createHeap(400, 0, Math.random);
  heap.limits.fill(12);
  heap.heights.fill(10);
  return { heap, isGround: false, left: 0, edge: 110, column: 2, step: 1, rest };
};

it('sweeps only where the pointer went, and never below what must stay', () => {
  const some = pile(0.5);
  for (let step = 0; step < 20; step += 1) sweep(some, gust());
  expect(some.heap.heights[75]).toBe(6);
  expect(some.heap.heights[10]).toBe(10);
  expect(sweep(some, gust())).toBeLessThan(1);
});

it('sweeps nothing when the pointer creeps or is far away', () => {
  expect(sweep(pile(0), gust({ vx: 20 }))).toBe(0);
  expect(sweep(pile(0), gust({ fromY: 300, y: 300 }))).toBe(0);
});

it('gives swept leaves to one sky only', () => {
  const first = vi.fn<(toss: Toss) => boolean>(() => true);
  const second = vi.fn<(toss: Toss) => boolean>(() => true);
  const close = openSky(first);
  const closeSecond = openSky(second);
  expect(sweepUp(pile(0), gust(), () => 0.9)).toBe(true);
  expect(first).toHaveBeenCalledOnce();
  expect(second).not.toHaveBeenCalled();
  close();
  tossLeaves({ x: 0, y: 0, vx: 0, vy: 0, count: 1 });
  expect(second).toHaveBeenCalledOnce();
  closeSecond();
  expect(sweepUp(pile(0), gust({ vx: 300 }), () => 0.9)).toBe(false);
});
