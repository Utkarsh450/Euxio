import { expect, it } from 'vitest';
import { dayText, moneyText, monthsFrom, monthsText } from './pause-plan.months';

it('skips the first months and names the next one to pay', () => {
  const months = monthsFrom('2026-11-30', 2, 4);
  expect(months.map(({ state }) => state)).toEqual(['skipped', 'skipped', 'next', 'later']);
  expect(months.map(({ name }) => name)).toEqual(['Nov', 'Dec', 'Jan', 'Feb']);
  // February has no 30th.
  expect(months[3]?.day).toBe('2027-02-28');
});

it('writes days, months and money', () => {
  expect(dayText('2027-01-14')).toBe('Jan 14');
  expect([1, 3].map(monthsText)).toEqual(['1 month', '3 months']);
  expect([12, 9.5].map((amount) => moneyText(amount, 'USD'))).toEqual(['$12', '$9.50']);
});
