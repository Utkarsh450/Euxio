import { expect, it } from 'vitest';
import { keyTarget, moveItem, sameOrder } from './order';

it('moves one item and leaves the original alone', () => {
  const items = ['a', 'b', 'c', 'd'];
  expect(moveItem(items, 0, 2)).toEqual(['b', 'c', 'a', 'd']);
  expect(moveItem(items, 3, 0)).toEqual(['d', 'a', 'b', 'c']);
  expect(moveItem(items, 1, 99)).toEqual(['a', 'c', 'd', 'b']);
  expect(items).toEqual(['a', 'b', 'c', 'd']);
});

it('changes nothing for a move to the same place or of nothing', () => {
  const items = ['a', 'b'];
  expect(moveItem(items, 1, 1)).toBe(items);
  expect(moveItem(items, 7, 0)).toBe(items);
});

it('knows where the keys go, and stops at the ends', () => {
  expect(keyTarget('ArrowUp', 0, 4)).toBe(0);
  expect(keyTarget('ArrowDown', 1, 4)).toBe(2);
  expect(keyTarget('ArrowDown', 3, 4)).toBe(3);
  expect(keyTarget('End', 0, 4)).toBe(3);
  expect(keyTarget('Home', 2, 4)).toBe(0);
  expect(keyTarget('a', 2, 4)).toBeUndefined();
});

it('compares orders', () => {
  expect(sameOrder(['a', 'b'], ['a', 'b'])).toBe(true);
  expect(sameOrder(['a', 'b'], ['b', 'a'])).toBe(false);
  expect(sameOrder(['a'], ['a', 'b'])).toBe(false);
});
