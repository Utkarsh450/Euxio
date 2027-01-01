import { expect, it } from 'vitest';
import { monthOf, toggled } from './workout-calendar.logic';

it('knows where a month starts and how long it is', () => {
  expect(monthOf(2027, 1)).toMatchObject({ empty: 4, name: 'January' });
  expect(monthOf(2028, 2).days).toHaveLength(29);
  expect(monthOf(2027, 2)).toMatchObject({ empty: 0 });
});

it('adds a day in order, and takes it back', () => {
  expect(toggled([2, 9], 4)).toEqual([2, 4, 9]);
  expect(toggled([2, 4, 9], 4)).toEqual([2, 9]);
});
