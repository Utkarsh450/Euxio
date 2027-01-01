import { expect, it } from 'vitest';
import { createCrowd } from './shape-swarm.crowd';
import { layOut, luck } from './shape-swarm.shapes';

const nobody = { x: 0, y: 0, near: 0 };
const apart = (one: Float32Array, two: Float32Array) =>
  one.reduce((most, value, i) => Math.max(most, Math.abs(value - (two[i] ?? 0))), 0);

it.each(['planet', 'heart', 'helix', 'knot', 'wave', 'star'] as const)(
  'lays out a %s that fits, the same way every time',
  (shape) => {
    const places = layOut(shape, 600);
    expect(places).toHaveLength(1800);
    expect(places.every((value) => Math.abs(value) < 1.45)).toBe(true);
    expect(Math.max(...places)).toBeGreaterThan(0.6);
    expect(layOut(shape, 600)).toEqual(places);
  },
);

it('gives every grain a luck of its own', () => {
  const all = Array.from({ length: 500 }, (_, grain) => luck(grain, 1));
  expect(new Set(all).size).toBeGreaterThan(490);
  expect(Math.min(...all)).toBeGreaterThanOrEqual(0);
  expect(Math.max(...all)).toBeLessThan(1);
});

it('flies to a new shape, and comes back after it was blown apart', () => {
  const [heart, knot] = [layOut('heart', 200), layOut('knot', 200)];
  const crowd = createCrowd(200, heart);
  const wait = (seconds: number) => {
    for (let frame = 0; frame < seconds * 60; frame += 1) crowd.step(1 / 60, nobody, 0, 1);
  };
  wait(0.5);
  expect(apart(crowd.at, heart)).toBeLessThan(0.001);
  crowd.aim(knot);
  wait(0.3);
  // Changing it on the way is fine too.
  crowd.aim(heart);
  crowd.aim(knot);
  wait(4);
  expect(apart(crowd.at, knot)).toBeLessThan(0.02);
  crowd.burst(0, 0);
  wait(0.2);
  expect(apart(crowd.at, knot)).toBeGreaterThan(0.3);
  wait(4);
  expect(apart(crowd.at, knot)).toBeLessThan(0.02);
});

it('makes room for a finger', () => {
  const crowd = createCrowd(1, new Float32Array([0.1, 0, 0]));
  for (let frame = 0; frame < 60; frame += 1) {
    crowd.step(1 / 60, { x: 0, y: 0, near: 1 }, 0, 1);
  }
  expect(crowd.at[0]).toBeGreaterThan(0.2);
});
