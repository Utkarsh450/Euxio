import { expect, it } from 'vitest';
import { rubberBand } from './pointer';

it('gives way less and less, in both directions, and never past the limit', () => {
  expect(rubberBand(0, 40)).toBe(0);
  expect(rubberBand(20, 40)).toBeGreaterThan(8);
  expect(rubberBand(40, 40) - rubberBand(20, 40)).toBeLessThan(rubberBand(20, 40));
  expect(rubberBand(-20, 40)).toBe(-rubberBand(20, 40));
  expect(rubberBand(9000, 40)).toBeLessThanOrEqual(40);
});
