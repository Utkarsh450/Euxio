import { expect, it } from 'vitest';
import { deals } from './deals.content';
import { currentDeals, dayOf, lastDay } from './deals.logic';
import type { Deal } from './deals.types';

const deal = (id: string, dates: Pick<Deal, 'from' | 'until'>): Deal => ({
  id,
  price: '$0',
  priceNote: '',
  title: id,
  text: '',
  points: [],
  picture: '',
  action: { label: 'Go', to: '/' },
  ...dates,
});
const all = [
  deal('open', {}),
  deal('january', { from: '2027-01-01', until: '2027-01-31' }),
  deal('later', { from: '2027-02-01' }),
];
const on = (day: string | null) => currentDeals(all, day).map(({ id }) => id);

it('shows a deal from its first to its last day', () => {
  expect(on('2026-12-31')).toEqual(['open']);
  expect(on('2027-01-01')).toEqual(['open', 'january']);
  expect(on('2027-01-31')).toEqual(['open', 'january']);
  expect(on('2027-02-01')).toEqual(['open', 'later']);
  expect(on(null)).toEqual(['open']);
});

it('writes days', () => {
  expect(dayOf(new Date(2027, 0, 5))).toBe('2027-01-05');
  expect(lastDay('2027-01-31')).toBe('January 31');
});

it('has only deals with real dates and an address on this site', () => {
  for (const { from, until, action } of deals) {
    for (const day of [from, until].filter((date) => date !== undefined)) {
      expect(dayOf(new Date(`${day}T12:00`))).toBe(day);
    }
    expect(action.to).toMatch(/^\//);
  }
});
