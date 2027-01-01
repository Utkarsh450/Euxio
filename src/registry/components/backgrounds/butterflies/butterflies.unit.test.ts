import { expect, it } from 'vitest';
import { flutter, newButterfly, startle } from './butterflies.motion';

const meadow = { width: 800, height: 400 };
const FRAME = 1 / 60;

it('flies to its goal, however far, and sits down', () => {
  for (let turn = 0; turn < 12; turn += 1) {
    const one = newButterfly(meadow, Math.random);
    one.rest = 0;
    one.goal = { x: 780, y: 30 };
    let seconds = 0;
    while (one.rest <= 0 && seconds < 40) {
      flutter(one, meadow, 1, FRAME, Math.random);
      seconds += FRAME;
    }
    expect(seconds).toBeLessThan(20);
    expect(Math.hypot(one.x - 780, one.y - 30)).toBeLessThan(6);
  }
});

it('flees away from a hand, but never out of the picture', () => {
  for (const place of [
    { x: 400, y: 200 },
    { x: 790, y: 390 },
  ]) {
    const one = { ...newButterfly(meadow, Math.random), ...place };
    startle(one, { x: place.x - 10, y: place.y }, meadow, () => 0.5);
    expect(one.rest).toBe(0);
    expect(one.goal.x).toBeLessThanOrEqual(760);
    expect(one.goal.y).toBeLessThanOrEqual(380);
  }
});

it('opens its wings between closed and flat, always', () => {
  const one = newButterfly(meadow, Math.random);
  for (let time = 0; time < 30; time += FRAME) {
    flutter(one, meadow, 1, FRAME, Math.random);
    expect(one.open).toBeGreaterThanOrEqual(0);
    expect(one.open).toBeLessThanOrEqual(1);
  }
});
