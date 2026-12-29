import { expect, it } from 'vitest';
import { positionAt } from './image-compare.position';

it.each([
  [150, 50],
  [100, 25],
  [0, 0],
  [900, 100],
])('a pointer at %i px is %i%%', (x, expected) => {
  expect(positionAt(x, 50, 200)).toBe(expected);
});

it('stays in the middle while the picture has no size', () => {
  expect(positionAt(80, 0, 0)).toBe(50);
});
