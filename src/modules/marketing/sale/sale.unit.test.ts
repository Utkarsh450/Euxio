import { expect, it } from 'vitest';
import { sale } from './sale.content';
import { dayOf, saleOn } from './sale.logic';
import type { Sale } from './sale.types';

const spring: Sale = {
  id: 'spring',
  soon: 'Soon',
  live: 'Live',
  action: { label: 'See', to: '/pricing' },
  from: '2027-03-01',
  until: '2027-03-10',
};

it('uses the day where the visitor is', () => {
  expect(dayOf(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05');
});

it.each([
  ['2027-02-28', { isLive: false, text: 'Soon', note: 'Starts March 1' }],
  ['2027-03-01', { isLive: true, text: 'Live', note: 'Until March 10' }],
  ['2027-03-10', { isLive: true, text: 'Live', note: 'Until March 10' }],
  ['2027-03-11', null],
  // The static HTML does not know the day.
  [null, null],
])('on %s', (day, shown) => {
  expect(saleOn(spring, day)).toEqual(shown);
});

it('only announces a sale without a day', () => {
  const { from: _from, until: _until, ...open } = spring;
  expect(saleOn(open, null)).toEqual({ isLive: false, text: 'Soon', note: null });
  expect(saleOn(open, '2030-01-01')).toEqual({ isLive: false, text: 'Soon', note: null });
});

it('has real days in the right order', () => {
  const days = [sale?.from, sale?.until].filter((day) => day !== undefined);
  expect(days.map((day) => new Date(day).toISOString().slice(0, 10))).toEqual(days);
  expect((sale?.until ?? '9') >= (sale?.from ?? '')).toBe(true);
});
