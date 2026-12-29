import { describe, expect, it } from 'vitest';
import { addDays, addMonths, clampDay, dayForKey, formatDay, todayFor, weeksOf } from './dates';

it('counts days over months, years and leap days', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  expect(addDays('2026-03-29', 1)).toBe('2026-03-30');
});

it('keeps the day of the month when that month has it', () => {
  expect(addMonths('2027-01-31', 1)).toBe('2027-02-28');
  expect(addMonths('2026-12-15', 1)).toBe('2027-01-15');
  expect(addMonths('2028-02-29', 12)).toBe('2029-02-28');
  expect(addMonths('2026-01-10', -1)).toBe('2025-12-10');
});

it('uses the day on the clock of the person', () => {
  expect(todayFor(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
});

describe('weeksOf', () => {
  it('starts on the chosen weekday and always has six weeks', () => {
    expect(weeksOf('2026-12-26', 1)[0]?.[0]).toBe('2026-11-30');
    expect(weeksOf('2026-12-26', 0)[0]?.[0]).toBe('2026-11-29');
    const february = weeksOf('2027-02-10', 1);
    expect(february).toHaveLength(6);
    expect(february[0]?.[0]).toBe('2027-02-01');
  });
});

it('stays between the first and last allowed day', () => {
  expect(clampDay('2026-01-01', '2026-02-01')).toBe('2026-02-01');
  expect(clampDay('2026-05-01', '2026-02-01', '2026-03-01')).toBe('2026-03-01');
  expect(clampDay('2026-05-01')).toBe('2026-05-01');
});

it.each([
  ['ArrowLeft', false, '2026-12-25'],
  ['ArrowDown', false, '2027-01-02'],
  ['Home', false, '2026-12-21'],
  ['End', false, '2026-12-27'],
  ['PageUp', false, '2026-11-26'],
  ['PageDown', true, '2027-12-26'],
  ['a', false, undefined],
])('%s with shift %s goes to %s', (key, shiftKey, day) => {
  expect(dayForKey('2026-12-26', { key, shiftKey }, 1)).toBe(day);
});

it('writes names in the chosen language', () => {
  expect(formatDay('2026-12-26', 'de-DE', { month: 'long' })).toBe('Dezember');
});
