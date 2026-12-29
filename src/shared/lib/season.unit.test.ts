import { expect, it } from 'vitest';
import { seasonIn, seasonOf } from './season';

it.each([
  ['2026-11-30T12:00:00', 'autumn'],
  ['2026-12-01T12:00:00', 'winter'],
  ['2027-02-28T12:00:00', 'winter'],
  ['2027-03-01T12:00:00', 'spring'],
  ['2027-05-31T12:00:00', 'spring'],
  ['2027-06-01T12:00:00', 'summer'],
  ['2027-08-31T12:00:00', 'summer'],
  ['2027-09-01T12:00:00', 'autumn'],
])('on %s it is %s', (date, season) => {
  expect(seasonOf(new Date(date))).toBe(season);
});

it('reads a season from the address, and ignores anything else', () => {
  expect(seasonIn('?season=spring')).toBe('spring');
  expect(seasonIn('?season=monsoon')).toBeUndefined();
  expect(seasonIn('')).toBeUndefined();
});
