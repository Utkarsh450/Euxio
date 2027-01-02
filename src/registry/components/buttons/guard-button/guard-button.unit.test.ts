import { expect, it } from 'vitest';
import { atRest, GUARD, jumpOf, pushOn, roomOf } from './guard-button.push';

it('loses after about as long as he was asked to hold on', () => {
  for (const holdFor of [1000, 1800, 4000]) {
    const push = atRest();
    let time = 0;
    while (!pushOn(push, 1 / 60, true, holdFor) && time < 20) time += 1 / 60;
    expect(time).toBeGreaterThan((holdFor / 1000) * 0.8);
    expect(time).toBeLessThan((holdFor / 1000) * 1.3);
  }
});

it('throws it all back when it is let go', () => {
  const push = { at: 0.8, speed: 1, rests: 0 };
  for (let i = 0; i < 120; i += 1) expect(pushOn(push, 1 / 60, false, 1000)).toBe(false);
  expect(push.at).toBeLessThan(0.01);
  expect(push.at).toBeGreaterThanOrEqual(0);
});

it('lets the letters jump only over him, and squeezes him at the wall', () => {
  expect(jumpOf(100, 100)).toBe(1);
  expect(jumpOf(100, 100 + GUARD.radius * 2)).toBe(0);
  expect(roomOf(0, 240)).toBe(1);
  expect(roomOf(213, 240)).toBeCloseTo(0.5);
  expect(roomOf(240, 240)).toBe(0);
});
