import { expect, it } from 'vitest';
import { newSlats, peek, rollOver, turnSlat } from './blinds-picture.motion';

it('turns over one after the other from the place that was hit, and stops exactly', () => {
  const slats = newSlats(10);
  rollOver(slats, 0, Math.PI);
  let seconds = 0;
  const arrived = slats.map(() => 0);
  let moving = true;
  while (moving && seconds < 6) {
    seconds += 1 / 60;
    moving = false;
    for (const [at, slat] of slats.entries()) {
      if (turnSlat(slat, 0, 1 / 60)) moving = true;
      if (slat.angle > Math.PI / 2 && arrived[at] === 0) arrived[at] = seconds;
    }
  }
  expect(seconds).toBeLessThan(2);
  expect(arrived).toEqual(arrived.toSorted((one, two) => one - two));
  expect(arrived[9]).toBeGreaterThan(arrived[0] ?? 0);
  for (const { angle } of slats) expect(angle).toBe(Math.PI);
});

it('opens only the slats near the hand', () => {
  expect(peek(5, 10, 0.55)).toBeGreaterThan(0.9);
  expect(peek(0, 10, 0.95)).toBeCloseTo(0);
  expect(peek(3, 10, null)).toBe(0);
});
