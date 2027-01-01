import { expect, it } from 'vitest';
import { blowAlong, drift, isAway, keepApart, newBubble, someRadius } from './soap-bubbles.motion';

const FRAME = 1 / 60;

it('rises until it is away, the small ones first', () => {
  const small = newBubble(200, 300, 15);
  const large = newBubble(200, 300, 60);
  for (let time = 0; time < 3; time += FRAME) {
    drift(small, 1, FRAME);
    drift(large, 1, FRAME);
  }
  expect(small.y).toBeLessThan(large.y);
  expect(large.y).toBeLessThan(300);
  expect(isAway(small, { width: 400, height: 300 })).toBe(false);
  for (let time = 0; time < 15; time += FRAME) drift(small, 1, FRAME);
  expect(isAway(small, { width: 400, height: 300 })).toBe(true);
});

it('is blown along by a hand nearby, wobbles, and becomes a ball again', () => {
  const near = newBubble(100, 100, 30);
  const far = newBubble(400, 100, 30);
  for (const bubble of [near, far]) blowAlong(bubble, { x: 80, y: 100 }, { x: 40, y: 0 });
  expect(near.speedX).toBeGreaterThan(40);
  expect(far.speedX).toBe(0);
  drift(near, 0, 0.05);
  expect(Math.abs(near.wobble)).toBeGreaterThan(0.01);
  for (let time = 0; time < 4; time += FRAME) drift(near, 0, FRAME);
  expect(Math.abs(near.wobble)).toBeLessThan(0.002);
  expect(Math.hypot(near.speedX, near.speedY)).toBeLessThan(0.5);
});

it('pushes bubbles apart that overlap, the small one more', () => {
  const small = newBubble(100, 100, 15);
  const large = newBubble(130, 100, 50);
  keepApart([small, large], FRAME);
  expect(small.speedX).toBeLessThan(0);
  expect(large.speedX).toBeGreaterThan(0);
  expect(Math.abs(small.speedX)).toBeGreaterThan(large.speedX);
});

it('makes them all of a useful size', () => {
  expect(someRadius(() => 0)).toBe(14);
  expect(someRadius(() => 1)).toBe(54);
});
