import { expect, it } from 'vitest';
import { burstDots, formatCount, shownCount } from './like-button.burst';

it('spreads the dots all around the heart', () => {
  const dots = burstDots(8);
  expect(dots).toHaveLength(8);
  expect(dots[0]).toMatchObject({ x: 0, y: -30 });
  expect(Math.abs(dots.reduce((sum, { x }) => sum + x, 0))).toBeLessThan(1);
});

it.each([
  [10, false, true, 11],
  [10, true, false, 9],
  [10, true, true, 10],
  [0, true, false, 0],
])('counts %i with liked %s and shown %s as %i', (count, liked, shown, total) => {
  expect(shownCount(count, liked, shown)).toBe(total);
});

it('shortens large counts', () => {
  expect(formatCount(999)).toBe('999');
  expect(formatCount(1284)).toBe('1.3K');
});
