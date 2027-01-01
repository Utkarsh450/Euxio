import { expect, it } from 'vitest';
import { letterDelay, nextWord } from './word-flip.cycle';

it('goes round, also with one word or none', () => {
  expect([0, 1, 2].map((index) => nextWord(index, 3))).toEqual([1, 2, 0]);
  expect(nextWord(0, 1)).toBe(0);
  expect(nextWord(0, 0)).toBe(0);
});

it('starts letters one after another, and a long word takes no longer', () => {
  expect(letterDelay(0, 6)).toBe(0);
  expect(letterDelay(3, 6)).toBeGreaterThan(letterDelay(2, 6));
  expect(letterDelay(29, 30)).toBeCloseTo(0.18);
  expect(letterDelay(0, 1)).toBe(0);
});
