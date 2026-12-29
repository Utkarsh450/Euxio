import { expect, it } from 'vitest';
import { flickDirection, heightOf, neighborOf, placeOf, ROW } from './notification-pile.places';

it('lets two messages peek out of the pile and hides the rest', () => {
  expect(placeOf(0, false)).toEqual({ y: 0, scale: 1, opacity: 1 });
  expect(placeOf(2, false).opacity).toBe(1);
  expect(placeOf(3, false)).toEqual({ ...placeOf(2, false), opacity: 0 });
});

it('makes room for exactly the rows it shows', () => {
  expect(heightOf(4, true)).toBe(placeOf(3, true).y + ROW);
  expect(heightOf(9, false)).toBe(placeOf(2, false).y + ROW);
  expect(heightOf(1, false)).toBe(ROW);
  expect(heightOf(0, true)).toBe(ROW);
});

it.each([
  [40, 100, 0],
  [130, 0, 1],
  [-130, 0, -1],
  [20, 800, 1],
  [130, -800, -1],
])('a drag of %i at speed %i goes to %i', (offset, velocity, direction) => {
  expect(flickDirection(offset, velocity)).toBe(direction);
});

it('passes the focus to the next message, or to the one before the last', () => {
  expect(neighborOf(['a', 'b', 'c'], 1)).toBe('c');
  expect(neighborOf(['a', 'b', 'c'], 2)).toBe('b');
  expect(neighborOf(['a'], 0)).toBeUndefined();
});
