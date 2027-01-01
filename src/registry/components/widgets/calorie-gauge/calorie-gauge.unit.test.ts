import { expect, it } from 'vitest';
import { arcOf } from './calorie-gauge.logic';

it('fills three quarters of a circle, and never more', () => {
  expect(arcOf(50, 100)).toBe(0.375);
  expect(arcOf(900, 100)).toBe(0.75);
  expect(arcOf(-5, 100)).toBe(0);
  expect(arcOf(5, 0)).toBe(0);
});
