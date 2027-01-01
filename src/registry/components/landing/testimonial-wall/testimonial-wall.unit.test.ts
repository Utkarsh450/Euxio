import { expect, it } from 'vitest';
import { columnsFor, copiesFor, deal } from './testimonial-wall.columns';

it('takes as many columns as fit', () => {
  expect([320, 500, 1000].map(columnsFor)).toEqual([1, 2, 3]);
});

it('deals everything out, and leaves no empty column', () => {
  expect(deal([1, 2, 3, 4, 5], 3)).toEqual([[1, 4], [2, 5], [3]]);
  expect(deal([1, 2], 3)).toEqual([[1], [2]]);
});

it('repeats short columns until their end is never in view', () => {
  expect(copiesFor(400, 900)).toBe(2);
  expect(copiesFor(400, 150)).toBe(4);
  expect(copiesFor(400, 0)).toBe(2);
});
