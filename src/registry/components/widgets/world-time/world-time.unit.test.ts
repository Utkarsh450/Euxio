import { expect, it } from 'vitest';
import { aheadOf, dayAt, differenceText } from './world-time.logic';

const [winter, summer] = [Date.UTC(2027, 0, 14, 12, 0), Date.UTC(2027, 6, 14, 12, 0)];

it('knows half hours and summer time', () => {
  expect(aheadOf(winter, 'Asia/Kolkata')).toBe(330);
  expect(aheadOf(winter, 'Europe/London')).toBe(0);
  expect(aheadOf(summer, 'Europe/London')).toBe(60);
  expect(aheadOf(winter, 'America/New_York')).toBe(-300);
});

it('writes the difference and the time', () => {
  expect([330, -300, 0].map(differenceText)).toEqual(['+5.5 h', '−5 h', 'Same']);
  expect(dayAt(winter, 'Asia/Tokyo')).toEqual({ text: '21:00', part: 0.875 });
  expect(dayAt(Date.UTC(2027, 0, 14, 23), 'Asia/Tokyo').text).toBe('08:00');
});
