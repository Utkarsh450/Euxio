import { expect, it } from 'vitest';
import { restOf } from './card-fan.stage';

it('comes to rest on a card, further away after a flick, and never past the ends', () => {
  expect(restOf(2.4, 0, 9)).toBe(2);
  expect(restOf(2.4, 6, 9)).toBe(4);
  expect(restOf(2.4, 900, 9)).toBe(5);
  expect(restOf(0.2, -40, 9)).toBe(0);
  expect(restOf(8.4, 40, 9)).toBe(8);
});
