import { expect, it } from 'vitest';
import { newJelly, radiusOf, squeezeOf, startle, swim, type Spot } from './jellyfish.motion';

const water = { width: 800, height: 500 };
const FRAME = 1 / 60;
const make = (place: Spot) => {
  const jelly = newJelly(water, 0, 1, () => 0.5);
  for (const points of jelly.threads) {
    for (const point of points) {
      point.x += place.x - jelly.x;
      point.y += place.y - jelly.y;
    }
  }
  return Object.assign(jelly, place);
};
const run = (jelly: ReturnType<typeof make>, seconds: number, hand: Spot | null, speed = 1) => {
  for (let time = 0; time < seconds; time += FRAME) {
    swim(jelly, water, hand, { size: 1, speed }, time, FRAME);
  }
};

it('swims up by pulsing, and comes back from below', () => {
  const jelly = make({ x: 400, y: 400 });
  run(jelly, 4, null);
  expect(jelly.y).toBeLessThan(380);
  for (let round = 0; round < 40; round += 1) {
    run(jelly, 2, null);
    expect(jelly.y).toBeGreaterThan(-200);
    expect(jelly.y).toBeLessThan(700);
  }
});

it('comes to a quiet hand, glows there, and flees from a click', () => {
  const jelly = make({ x: 250, y: 250 });
  const hand = { x: 450, y: 250 };
  run(jelly, 14, hand);
  const far = () => Math.hypot(jelly.x - hand.x, jelly.y - hand.y);
  expect(far()).toBeLessThan(150);
  expect(jelly.glow).toBeGreaterThan(0.4);
  const before = far();
  startle(jelly, hand);
  run(jelly, 1, hand);
  expect(far()).toBeGreaterThan(before + 60);
});

it('rests at speed 0', () => {
  const jelly = make({ x: 400, y: 250 });
  run(jelly, 5, null, 0);
  expect(jelly).toMatchObject({ x: 400, y: 250 });
});

it('closes its bell quickly and opens it slowly, without a jump', () => {
  expect(squeezeOf(0)).toBeCloseTo(0);
  expect(squeezeOf(0.22)).toBeCloseTo(1);
  expect(squeezeOf(0.999)).toBeCloseTo(0, 1);
});

it('never lets go of its threads', () => {
  const jelly = make({ x: 400, y: 250 });
  startle(jelly, { x: 390, y: 260 });
  run(jelly, 3, null);
  for (const points of jelly.threads) {
    expect(Math.hypot(points[0]!.x - jelly.x, points[0]!.y - jelly.y)).toBeLessThan(
      radiusOf(jelly, 1) * 1.01,
    );
  }
});
