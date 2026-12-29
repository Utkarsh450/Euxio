import { expect, it } from 'vitest';
import { awayFrom, circling, paceOf, swingBack } from './echo-text.motion';

it('swings away from the pointer, and never too far', () => {
  const middle = { x: 100, y: 100 };
  expect(awayFrom(middle, middle, 50)).toEqual({ x: 0, y: 0 });
  const right = awayFrom({ x: 160, y: 100 }, middle, 50);
  expect(right.x).toBeLessThan(0);
  expect(right.y).toBeCloseTo(0);
  expect(Math.abs(awayFrom({ x: 9000, y: 100 }, middle, 50).x)).toBeLessThanOrEqual(1);
  expect(Math.hypot(circling(3).x, circling(3).y)).toBeCloseTo(0.7);
});

it('lets the last echo follow the slowest', () => {
  expect(paceOf(0, 6)).toBeGreaterThan(paceOf(5, 6));
  expect(paceOf(5, 6)).toBeGreaterThan(0);
});

it('widens after a tap and comes back to rest', () => {
  let spring = { value: 1, speed: 26 };
  spring = swingBack(spring, 0.08);
  expect(spring.value).toBeGreaterThan(1.5);
  for (let frame = 0; frame < 180; frame += 1) spring = swingBack(spring, 1 / 60);
  expect(spring).toEqual({ value: 1, speed: 0 });
});
