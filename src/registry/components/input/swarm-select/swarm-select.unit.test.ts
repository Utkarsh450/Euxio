import { expect, it } from 'vitest';
import { typedIndex } from './swarm-select.keys';

const names = ['Ash', 'Birch', 'Beech', 'Cedar'];

it('finds what was typed, and goes round with the same letter', () => {
  expect(typedIndex(names, 'c', 0)).toBe(3);
  expect(typedIndex(names, 'bee', 0)).toBe(2);
  expect(typedIndex(names, 'b', 1)).toBe(2);
  expect(typedIndex(names, 'bb', 2)).toBe(1);
  expect(typedIndex(names, 'x', 0)).toBe(-1);
});
