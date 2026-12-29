import { expect, it } from 'vitest';
import { moveActive, searchView } from './expanding-search.view';

const found = [{ id: 'a', label: 'A' }];

it.each([
  ['  ', 'idle', null, 'none'],
  ['a', 'idle', null, 'loading'],
  ['a', 'pending', null, 'loading'],
  ['a', 'pending', found, 'results'],
  ['a', 'success', [], 'empty'],
  ['a', 'error', found, 'error'],
] as const)('%j while %s with %j shows %s', (query, status, results, view) => {
  expect(searchView(query, status, results)).toBe(view);
});

it.each([
  [-1, 1, 3, 0],
  [-1, -1, 3, 2],
  [2, 1, 3, 0],
  [0, -1, 3, 2],
  [-1, 1, 0, -1],
] as const)('from row %i, step %i of %i goes to %i', (now, step, count, next) => {
  expect(moveActive(now, step, count)).toBe(next);
});
