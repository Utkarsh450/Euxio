import { expect, it } from 'vitest';
import { arrowIndex } from './arrow-keys';

it.each([
  ['ArrowDown', 0, 1],
  ['ArrowDown', 2, 0],
  ['ArrowUp', 2, 1],
  ['ArrowUp', 0, 2],
  ['Home', 2, 0],
  ['End', 0, 2],
  ['a', 1, undefined],
])('%s from %i goes to %s', (key, now, next) => {
  expect(arrowIndex(key, now, 3)).toBe(next);
});
