import { expect, it } from 'vitest';
import { clipFor, nameOf, starAt } from './star-rating.math';

it.each([
  [-20, 1],
  [0, 1],
  [59, 1],
  [61, 2],
  [299, 5],
  [900, 5],
])('finds the star at %i pixels', (x, star) => {
  expect(starAt(x, 300, 5)).toBe(star);
});

it('stays on the first star before the bar has a size', () => {
  expect(starAt(10, 0, 5)).toBe(1);
});

it('cuts the color off after the last filled star, also when the spring overshoots', () => {
  expect(clipFor(3, 5)).toContain('inset(0% 40%');
  expect(clipFor(5.4, 5)).toContain('inset(0% 0%');
  expect(clipFor(-0.2, 5)).toContain('inset(0% 100%');
});

it('names a star with its word', () => {
  expect(nameOf(1)).toBe('1 star');
  expect(nameOf(4, 'Really good')).toBe('4 stars, Really good');
});
