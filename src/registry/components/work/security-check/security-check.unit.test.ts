import { expect, it } from 'vitest';
import { piecesOf, splitIssues, titleFor } from './security-check.pieces';

it('shares the outline between the issues, with room in between', () => {
  const pieces = piecesOf(4, false);
  expect(pieces).toHaveLength(4);
  const [first, second] = pieces;
  expect((first?.start ?? 0) + (first?.long ?? 0)).toBeLessThan(second?.start ?? 0);
});

const total = (count: number, whole: boolean) =>
  piecesOf(count, whole).reduce((sum, { long }) => sum + long, 0);

it('closes the outline when everything is solved, and with only one issue', () => {
  expect(total(4, true)).toBeCloseTo(1);
  expect(total(1, false)).toBeCloseTo(1);
  expect(total(0, true)).toBeCloseTo(1);
});

it('splits the issues and forgets unknown ones', () => {
  const issues = ['a', 'b'].map((id) => ({ id, label: id }));
  const { open, closed } = splitIssues(issues, ['b', 'gone']);
  expect([open, closed].map((list) => list.map(({ id }) => id))).toEqual([['a'], ['b']]);
});

it('says how much is left', () => {
  expect([0, 1, 3].map(titleFor)).toEqual([
    'Your account is protected',
    '1 thing to look at',
    '3 things to look at',
  ]);
});
