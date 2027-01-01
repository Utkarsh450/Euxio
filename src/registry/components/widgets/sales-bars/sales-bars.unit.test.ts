import { expect, it } from 'vitest';
import { bestOf, heightsOf, totalOf } from './sales-bars.logic';

const hours = [0, 5, 200, 100].map((value, index) => ({ id: `h${index}`, label: '', value }));

it('adds up, and finds the best hour', () => {
  expect(totalOf(hours)).toBe(305);
  expect(bestOf(hours)).toBe('h2');
  expect(bestOf([])).toBeUndefined();
});

it('keeps small sales visible and empty hours empty', () => {
  expect(heightsOf(hours)).toEqual([0, 0.1, 1, 0.5]);
});
