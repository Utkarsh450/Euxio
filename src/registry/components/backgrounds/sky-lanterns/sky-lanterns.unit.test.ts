import { expect, it } from 'vitest';
import { halfOf, newLantern, rise } from './sky-lanterns.motion';

const sky = { width: 600, height: 400 };
const FRAME = 1 / 60;

const timeOf = (near: number) => {
  const one = { ...newLantern(sky, 0, () => 0.5), near, y: 400 };
  let seconds = 0;
  while (rise(one, sky, 1, 1, seconds, FRAME) && seconds < 120) seconds += FRAME;
  return seconds;
};

it('rises out of the sky, a near one sooner than a far one', () => {
  expect(timeOf(1)).toBeLessThan(timeOf(0));
  expect(timeOf(0)).toBeLessThan(60);
});

it('hangs in the air at speed 0, also after a push', () => {
  const one = newLantern(sky, 0, () => 0.5);
  one.speedX = 200;
  for (let time = 0; time < 12; time += FRAME) rise(one, sky, 1, 0, time, FRAME);
  expect(Math.abs(one.speedX) + Math.abs(one.speedY)).toBeLessThan(0.1);
  expect(one.tilt).toBeCloseTo(0);
});

it('starts where you click, close to you', () => {
  const one = newLantern(sky, 3, () => 0, { x: 40, y: 50 });
  expect(one).toMatchObject({ x: 40, y: 50, extra: true });
  expect(halfOf(one, 1)).toBeGreaterThan(20);
});
