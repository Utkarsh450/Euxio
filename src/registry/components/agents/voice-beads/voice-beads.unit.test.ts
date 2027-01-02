import { expect, it } from 'vitest';
import { beadsFor, gravity, keepIn, RADIUS, roll, tipped, type Bead } from './voice-beads.physics';

const box = { width: 300, height: 120, round: 28, hasFloor: true };
const heap = (count: number): Bead[] =>
  Array.from({ length: count }, (_, i) => ({
    x: 20 + ((i * 7) % 260),
    y: 20 + Math.floor(i / 37) * 7,
    right: 0,
    down: 0,
  }));
const run = (beads: Bead[], seconds: number, pull = gravity, where = box) => {
  for (let i = 0; i < seconds * 60; i += 1) roll(beads, 1 / 60, pull, where);
};

it('comes to rest on the floor, and hardly one lies inside another', () => {
  const beads = heap(120);
  run(beads, 4);
  for (const { x, y } of beads) {
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThanOrEqual(box.width);
    expect(y).toBeLessThanOrEqual(box.height);
  }
  let worst = RADIUS * 2;
  for (const [i, one] of beads.entries())
    for (const two of beads.slice(i + 1))
      worst = Math.min(worst, Math.hypot(one.x - two.x, one.y - two.y));
  expect(worst).toBeGreaterThan(RADIUS * 1.1);
});

it('follows the box when it is tipped, and falls out when the floor is gone', () => {
  const beads = heap(60);
  const middle = () => beads.reduce((sum, { x }) => sum + x, 0) / beads.length;
  run(beads, 2);
  const before = middle();
  run(beads, 0.6, tipped(0.5));
  expect(middle()).toBeGreaterThan(before + 20);
  run(beads, 1, gravity, { ...box, hasFloor: false });
  expect(beads.every(({ y }) => y > box.height)).toBe(true);
});

it('keeps the round corners free', () => {
  const bead = { x: 4, y: 118, right: 0, down: 50 };
  keepIn(bead, box);
  expect(Math.hypot(bead.x - 28, bead.y - 92)).toBeLessThanOrEqual(28);
  expect(beadsFor(300, 20)).toBeGreaterThan(100);
  expect(beadsFor(4000, 40)).toBe(460);
});
