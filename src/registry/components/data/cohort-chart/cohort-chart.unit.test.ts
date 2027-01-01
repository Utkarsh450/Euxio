import { expect, it } from 'vitest';
import { averageAt, columnsOf, levelOf, lineOf, moveCell } from './cohort-chart.math';
import { describeCell } from './cohort-chart.words';

const cohorts = [
  { id: 'a', label: 'May', size: 300, values: [60, 40, 20] },
  { id: 'b', label: 'June', size: 100, values: [80, 60] },
];

it('counts large groups more in the average', () => {
  expect(averageAt(cohorts, 0)).toBe(65);
  expect(averageAt(cohorts, 2)).toBe(20);
  expect(averageAt(cohorts, 9)).toBe(0);
  expect(columnsOf(cohorts)).toBe(3);
});

it.each([
  [20, 0],
  [80, 5],
  [50, 3],
])('gives %i the color %i', (value, level) => {
  expect(levelOf(value, 20, 80, 6)).toBe(level);
});

it('draws points above the middle of their columns', () => {
  expect(lineOf([80, 20], 2, 20, 80)).toBe('M25.00,6.00L75.00,94.00');
});

it.each([
  ['ArrowRight', { row: 0, column: 2 }, { row: 0, column: 2 }],
  ['ArrowDown', { row: 0, column: 2 }, { row: 1, column: 1 }],
  ['ArrowUp', { row: 0, column: 1 }, { row: 0, column: 1 }],
  ['End', { row: 1, column: 0 }, { row: 1, column: 1 }],
  ['a', { row: 0, column: 0 }, undefined],
])('%s stays on cells with a value', (key, from, to) => {
  expect(moveCell(key, from, cohorts)).toEqual(to);
});

it('says the numbers in words', () => {
  expect(describeCell(cohorts, null, 'month').headline).toBe('20% stay after 3 months');
  expect(describeCell(cohorts, { row: 1, column: 0 }, 'month')).toEqual({
    headline: '80% of June stayed',
    detail: '80 of 100 after 1 month, 15 points above average',
  });
});
