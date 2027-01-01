import { expect, it } from 'vitest';
import { lettersOf, nextLetter } from './split-flap.letters';

it('fills a line with blanks, and leaves out what it has no flap for', () => {
  expect(lettersOf('Oslo', 6)).toEqual(['O', 'S', 'L', 'O', ' ', ' ']);
  expect(lettersOf('é#1', 3)).toEqual([' ', ' ', '1']);
  expect(lettersOf('too long', 3)).toEqual(['T', 'O', 'O']);
});

it('reaches every letter from every other one in a few flips', () => {
  for (const from of ' AZ09!') {
    for (const goal of ' AMZ05?') {
      let now = from;
      let flips = 0;
      while (now !== goal && flips < 50) {
        now = nextLetter(now, goal);
        flips += 1;
      }
      expect(now).toBe(goal);
      expect(flips).toBeLessThanOrEqual(10);
    }
  }
});
