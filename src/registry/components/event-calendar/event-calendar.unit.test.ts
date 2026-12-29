import { expect, it } from 'vitest';
import { groupByDay, tint } from './event-calendar.days';

const event = (id: string, date: string) => ({ id, date, title: id, color: '#123456' });

it('puts events of the same day together, in their order', () => {
  const days = groupByDay([
    event('a', '2027-01-02'),
    event('b', '2027-01-05'),
    event('c', '2027-01-02'),
  ]);
  expect(days.get('2027-01-02')?.map(({ id }) => id)).toEqual(['a', 'c']);
  expect(days.get('2027-01-05')).toHaveLength(1);
  expect(days.has('2027-01-03')).toBe(false);
});

it('mixes the color into the card, so it works in light and dark mode', () => {
  expect(tint('#123456', 18)).toBe('color-mix(in oklab, #123456 18%, var(--card))');
});
