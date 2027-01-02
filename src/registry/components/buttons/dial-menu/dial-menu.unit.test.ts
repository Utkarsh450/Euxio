import { expect, it } from 'vitest';
import { closest, landOn, slicePath, topOf, turnTo } from './dial-menu.turn';

it('knows who is at the top, also after many turns', () => {
  for (const count of [4, 5, 8])
    for (let index = 0; index < count; index += 1)
      for (const now of [0, 350, -1000]) {
        const turn = turnTo(index, count, now);
        expect(topOf(turn, count)).toBe(index);
        expect(Math.abs(turn - now)).toBeLessThanOrEqual(180);
      }
});

it('always lands on one of them, and further when it is flung', () => {
  expect(landOn(50, 0, 8)).toBe(45);
  expect(landOn(50, 600, 8)).toBeGreaterThan(180);
  expect(landOn(50, 99_999, 8)).toBeLessThan(500);
  expect(closest(-170, 180)).toBe(190);
});

it('draws a slice around the top', () => {
  expect(slicePath(50, 100, 90)).toMatch(/^M29\.29 29\.29A100 100/);
});
