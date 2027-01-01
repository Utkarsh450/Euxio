import { expect, it } from 'vitest';
import { float, headOf, newFlower, newSeeds, release, sway } from './dandelion.motion';

const FRAME = 1 / 60;

it('spreads the seeds evenly over the ball', () => {
  const seeds = newSeeds();
  const middle = (pick: 'onX' | 'onY' | 'near') =>
    seeds.reduce((sum, seed) => sum + seed[pick], 0) / seeds.length;
  expect(middle('onX')).toBeCloseTo(0, 1);
  expect(middle('onY')).toBeCloseTo(0, 1);
  expect(middle('near')).toBeCloseTo(0);
  for (const { onX, onY, near } of seeds) expect(Math.hypot(onX, onY, near)).toBeCloseTo(1);
});

it('bends in the wind, never too far, and stands straight again', () => {
  const flower = newFlower(0, 800, 400, 1);
  for (let time = 0; time < 4; time += FRAME) sway(flower, 9999, FRAME);
  expect(flower.bend).toBeGreaterThan(20);
  expect(flower.bend).toBeLessThan(flower.height * 0.6);
  expect(headOf(flower, 400).y).toBeGreaterThan(400 - flower.height);
  let seconds = 0;
  while (sway(flower, 0, FRAME) && seconds < 20) seconds += FRAME;
  expect(seconds).toBeLessThan(6);
  expect(flower.bend).toBeCloseTo(0, 0);
});

it('carries every seed out of the picture', () => {
  for (const seed of newSeeds()) {
    release(seed, { x: 200, y: 200 }, { x: -200, y: 200 }, Math.random);
    let seconds = 0;
    while (seed.flight && seed.flight.y > -60 && seconds < 40) {
      float(seed, 1, seconds, FRAME);
      seconds += FRAME;
    }
    expect(seconds).toBeLessThan(25);
  }
});
