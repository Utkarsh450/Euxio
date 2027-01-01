import { expect, it } from 'vitest';
import { comeDown, scatter, stir, type LyingLeaf, type Moved } from './leaf.litter';
import { playWith } from './leaf.play';
import { leavesOnEdge, leavesOnGround } from './leaf.pile';
import type { Gust } from './leaf.wind';
import { addFlake, createHeap } from './seasons.heap';
import { createGround } from './snow.ground';

const leaves: LyingLeaf[] = Array.from({ length: 40 }, (_, at) => ({
  x: at * 10,
  up: 0,
  place: at,
  landed: 1,
}));
const bed = { width: 400, heightAt: () => 0 };
const gust = (change: Partial<Gust> = {}): Gust => ({
  fromX: 190,
  fromY: 0,
  x: 200,
  y: 0,
  vx: 600,
  vy: 0,
  ...change,
});
const half = () => 0.5;
const rest = (litter: Map<number, Moved>, check?: () => void) => {
  for (let step = 0; step < 600; step += 1) {
    if (!comeDown(litter, leaves, bed, 1 / 60)) return step;
    check?.();
  }
  throw new Error('The leaves never came to rest');
};

it('lifts the leaves near the pointer, takes them along and lets them lie down again', () => {
  const litter = new Map<number, Moved>();
  stir(litter, leaves, gust(), half);
  comeDown(litter, leaves, bed, 1 / 60);
  expect(litter.get(20)?.y).toBeLessThan(0);
  expect(litter.has(2)).toBe(false);
  expect(rest(litter)).toBeGreaterThan(10);
  expect(litter.get(20)).toMatchObject({ y: 0, vx: 0, vy: 0, resting: true });
  expect(litter.get(20)?.x).toBeGreaterThan(5);
});

/** How high a leaf jumps for a pointer of this speed. */
const highest = (vx: number) => {
  const litter = new Map<number, Moved>();
  stir(litter, leaves, gust({ vx }), half);
  let top = 0;
  if (litter.size > 0) rest(litter, () => (top = Math.min(top, litter.get(20)?.y ?? 0)));
  return Math.abs(top);
};

it('jumps higher for a quicker pointer, and not at all for one that creeps', () => {
  expect(highest(20)).toBe(0);
  expect(highest(150)).toBeGreaterThan(2);
  expect(highest(900)).toBeGreaterThan(highest(150) * 2);
});

it('throws leaves away from a click, on both sides', () => {
  const litter = new Map<number, Moved>();
  scatter(litter, leaves, { x: 205, y: 0 }, half);
  expect(litter.get(17)?.vx).toBeLessThan(0);
  expect(litter.get(24)?.vx).toBeGreaterThan(0);
  expect(litter.has(39)).toBe(false);
});

it('keeps every leaf on its pile, however long you play with it', () => {
  let [farthest, highestLeaf, isInside] = [0, 0, true];
  const litter = new Map<number, Moved>();
  for (let step = 0; step < 900; step += 1) {
    const x = (step * 15) % 400;
    stir(litter, leaves, gust({ fromX: x - 15, x, vx: 900 }), Math.random);
    comeDown(litter, leaves, bed, 1 / 60);
    for (const { x: home, place } of leaves) {
      const moved = litter.get(place);
      if (!moved) continue;
      farthest = Math.max(farthest, Math.abs(moved.x));
      highestLeaf = Math.max(highestLeaf, -moved.y);
      isInside &&= home + moved.x >= 0 && home + moved.x <= bed.width;
    }
  }
  expect(farthest).toBeLessThanOrEqual(80);
  expect(highestLeaf).toBeLessThanOrEqual(48);
  expect(isInside).toBe(true);
  rest(litter);
});

it.each([
  ['card', false],
  ['ground', true],
] as const)('plays with the pile on a %s, and says when it is quiet again', (_, isGround) => {
  const heap = isGround ? createGround(600, half) : createHeap(600, 20, half);
  const [column, step] = isGround ? [3, 3 * 0.62] : [2, 1];
  const pile = { heap, isGround, left: 100, edge: 500, column, step, rest: 0 };
  const lying = isGround ? leavesOnGround(heap) : leavesOnEdge(heap);
  const play = (moved: Partial<Parameters<typeof playWith>[2]>) =>
    playWith(pile, lying, { gust: null, tap: null, seconds: 1 / 60, ...moved });
  expect(play({})).toBe(false);
  expect(play({ gust: gust({ fromX: 390, x: 400, fromY: 100, y: 100 }) })).toBe(false);
  expect(play({ gust: gust({ fromX: 390, x: 400, fromY: 495, y: 495 }) })).toBe(true);
  expect(play({ tap: { x: 400, y: 495 } })).toBe(true);
  let steps = 0;
  while (play({})) steps += 1;
  expect(steps).toBeGreaterThan(10);
  expect(steps).toBeLessThan(400);
});

it('says when a full pile takes no more', () => {
  const heap = createHeap(400, 0, half);
  heap.limits.fill(5);
  heap.heights.fill(0);
  expect(addFlake(heap, 100, 3)).toBe(true);
  heap.heights.fill(5);
  expect(addFlake(heap, 100, 3)).toBe(false);
});
