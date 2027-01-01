import { expect, it } from 'vitest';
import { allLie, fall, rise, standUp, tip } from './domino-ring.motion';
import { ringOf } from './domino-ring.shape';

const FRAME = 1 / 60;

it('runs around both ways until all of them lie, and hits each one once', () => {
  const ring = standUp(40);
  const hits: number[] = [];
  expect(tip(ring, 10)).toBe(true);
  let seconds = 0;
  while (!allLie(ring) && seconds < 20) {
    fall(ring, FRAME, (at) => hits.push(at));
    seconds += FRAME;
  }
  expect(seconds).toBeLessThan(8);
  expect(hits.toSorted((left, right) => left - right)).toEqual(
    ring.map((_, at) => at).filter((at) => at !== 10 && at !== 9),
  );
  // Both waves are about equally long.
  const forward = ring.filter(({ way }) => way === 1).length;
  expect(Math.abs(forward - 20)).toBeLessThan(4);
});

it('cannot be tipped again before it stands, and then it is as before', () => {
  const ring = standUp(12);
  tip(ring, 0);
  expect(tip(ring, 5)).toBe(false);
  for (let time = 0; time < 5; time += FRAME) fall(ring, FRAME);
  expect(allLie(ring)).toBe(true);
  rise(ring, 0);
  for (let time = 0; time < 5; time += FRAME) fall(ring, FRAME);
  expect(ring).toEqual(standUp(12));
  expect(fall(ring, FRAME)).toBe(false);
  expect(tip(ring, 5)).toBe(true);
});

it('only wobbles after a nudge', () => {
  const ring = standUp(12);
  ring[3]!.speed = 2;
  for (let time = 0; time < 3; time += FRAME) fall(ring, FRAME);
  expect(ring).toEqual(standUp(12));
});

it('stands at equal distances on a ring that fits', () => {
  const places = ringOf({ width: 800, height: 400 }, 60, 5);
  const gaps = places.map(({ x, z }, at) => {
    const next = places[(at + 1) % places.length]!;
    return Math.hypot(next.x - x, next.z - z);
  });
  expect(Math.max(...gaps) / Math.min(...gaps)).toBeLessThan(1.15);
  for (const { x } of places) expect(Math.abs(x)).toBeLessThan(400);
});
