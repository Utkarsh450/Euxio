import { expect, it } from 'vitest';
import { roomState, sharesOf, tokenText, usedBy } from './agent-context.room';

const parts = [
  { id: 'a', label: 'A', tokens: 60 },
  { id: 'b', label: 'B', tokens: 20 },
];

it('writes tokens short', () => {
  expect([0, 900, 6400, 14_200, 200_000, 1_000_000].map(tokenText)).toEqual([
    '0',
    '900',
    '6.4k',
    '14.2k',
    '200k',
    '1M',
  ]);
});

it('fills the bar by share, and never more than whole', () => {
  expect(usedBy(parts)).toBe(80);
  expect(sharesOf(parts, 200)).toEqual([30, 10]);
  expect(sharesOf(parts, 40).reduce((sum, share) => sum + share, 0)).toBeCloseTo(100);
  expect(sharesOf([], 0)).toEqual([]);
});

it('warns before it is full', () => {
  expect([10, 80, 100, 101].map((used) => roomState(used, 100, 0.8))).toEqual([
    'fine',
    'tight',
    'tight',
    'over',
  ]);
});
