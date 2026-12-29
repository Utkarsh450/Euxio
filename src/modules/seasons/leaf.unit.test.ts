import { expect, it } from 'vitest';
import { createFall, poseOf, sink, startAt, thrownLeaf } from './leaf.fall';
import { leavesOnEdge } from './leaf.pile';
import { colors, shapes } from './leaf.shapes';
import { turnShape } from './leaf.sprite';
import { createHeap } from './seasons.heap';

const all = [...shapes.autumn, ...shapes.spring];
const blocks = (lines: readonly string[]) => lines.join('').replaceAll('.', '').length;

it('draws every leaf from full rows of known blocks', () => {
  for (const shape of all) {
    expect(new Set(shape.map((line) => line.length)).size).toBe(1);
    expect(shape.join('')).toMatch(/^[.xo]+$/);
  }
});

it('turns a leaf without cutting it off, and makes it narrow seen from its edge', () => {
  for (const shape of all) {
    for (let turn = 0; turn < 16; turn += 1) {
      const angle = (turn / 16) * Math.PI * 2;
      const face = turnShape(shape, angle, 1);
      expect(blocks(face)).toBeGreaterThan(blocks(shape) * 0.75);
      expect(blocks(turnShape(shape, angle, 0.3))).toBeLessThan(blocks(face));
    }
  }
});

it('spreads the leaves over the whole sky', () => {
  const leaves = createFall({ width: 1400, height: 800 }, 0.2, Math.random);
  expect(leaves.length).toBeGreaterThan(20);
  const thirds = [0, 1, 2].map((at) => leaves.filter(({ x }) => Math.floor(x * 3) === at).length);
  expect(Math.max(...thirds) - Math.min(...thirds)).toBeLessThanOrEqual(2);
});

it('sinks smoothly and starts again above the picture', () => {
  const [leaf] = createFall({ width: 400, height: 300 }, 0.1, () => 0.5);
  if (!leaf) throw new Error('No leaf');
  const jumps: number[] = [];
  const starts: number[] = [];
  let before = poseOf(leaf, 0, 400);
  for (let step = 1; step < 3000; step += 1) {
    const from = leaf.y;
    sink(leaf, 1 / 60, { width: 400, height: 300 }, () => 0.2);
    const pose = poseOf(leaf, step / 60, 400);
    if (leaf.y > from) jumps.push(Math.hypot(pose.x - before.x, pose.y - before.y));
    else starts.push(leaf.y);
    before = pose;
  }
  expect(Math.max(...jumps)).toBeLessThan(3);
  expect(starts.length).toBeGreaterThan(1);
  expect(Math.max(...starts)).toBeLessThan(-30);
});

it('lets more leaves lie where the pile is higher, and keeps the ones that are there', () => {
  const heap = createHeap(500, 20, Math.random);
  heap.limits.fill(12);
  heap.heights.fill(4);
  const few = leavesOnEdge(heap);
  heap.heights.fill(12);
  const many = leavesOnEdge(heap);
  expect(few.length).toBeGreaterThan(10);
  expect(many.length).toBeGreaterThan(few.length);
  expect(many.map(({ place }) => place)).toEqual(
    expect.arrayContaining(few.map(({ place }) => place)),
  );
  heap.heights.fill(0);
  expect(leavesOnEdge(heap)).toEqual([]);
});

it('has the same number of colors in both themes', () => {
  for (const { dark, light } of Object.values(colors)) expect(dark).toHaveLength(light.length);
});

it('lets a thrown leaf start exactly at the point of the click', () => {
  const at = { x: 300, y: 200 };
  const leaf = thrownLeaf({ x: 0.3, y: 200, vx: 0, vy: 0 }, () => 0.8);
  const pose = poseOf(startAt(leaf, at, 7, 1000), 7, 1000);
  expect(pose.x).toBeCloseTo(at.x);
  expect(pose.y).toBeCloseTo(at.y);
});
