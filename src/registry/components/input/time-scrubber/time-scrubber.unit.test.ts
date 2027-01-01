import { describe, expect, it } from 'vitest';
import {
  formatTime,
  hourLabel,
  hourTicks,
  landing,
  PIXELS_PER_MINUTE,
  rulerOffset,
  snapTime,
} from './time-scrubber.time';

const day = { min: 0, max: 1439, step: 15 };

it('snaps to the nearest choice and stays in range', () => {
  expect(snapTime(577, day)).toBe(570);
  expect(snapTime(578, day)).toBe(585);
  expect(snapTime(-50, day)).toBe(0);
  expect(snapTime(5000, day)).toBe(1425);
  expect(snapTime(545, { min: 540, max: 600, step: 25 })).toBe(540);
});

it('coasts further when thrown faster, and never past the end', () => {
  const x = -600 * PIXELS_PER_MINUTE;
  expect(landing(x, 0, day)).toBe(600);
  expect(landing(x, -500, day)).toBeGreaterThan(landing(x, -100, day));
  expect(landing(x, -99_999, day)).toBe(1425);
});

it('resists being pulled past the ends', () => {
  expect(rulerOffset(100, day)).toBe(25);
  expect(rulerOffset(-300, day)).toBe(-300);
});

describe('formatTime', () => {
  it.each([
    [0, '12:00', 'AM', '00:00'],
    [570, '9:30', 'AM', '09:30'],
    [720, '12:00', 'PM', '12:00'],
    [1425, '11:45', 'PM', '23:45'],
  ])('%i minutes', (minutes, clock, period, clock24) => {
    expect(formatTime(minutes, '12h')).toEqual({ clock, period });
    expect(formatTime(minutes, '24h')).toEqual({ clock: clock24, period: '' });
  });
});

it('labels hours and draws ticks only inside the range', () => {
  expect(hourLabel(13, '12h')).toBe('1 PM');
  expect(hourLabel(13, '24h')).toBe('13:00');
  expect(hourTicks(9, day).match(/M/g)).toHaveLength(12);
  expect(hourTicks(9, { ...day, min: 570 }).match(/M/g)).toHaveLength(6);
});
