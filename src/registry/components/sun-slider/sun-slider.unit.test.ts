import { expect, it } from 'vitest';
import { lightText, sunHeight, timeText } from './sun-slider.day';

const at = (minutes: number) => sunHeight(minutes, 360, 1080);

it('rises, stands highest at noon, and is below the horizon at night', () => {
  expect(at(360)).toBeCloseTo(0);
  expect(at(720)).toBeCloseTo(1);
  expect(at(1080)).toBeCloseTo(0);
  expect(at(0)).toBeCloseTo(-1);
  // The night has no seam at midnight.
  expect(at(1439)).toBeCloseTo(at(0), 1);
});

const height = (minutes: number) => sunHeight(minutes, 480, 960);
it('runs through the horizon without a corner, also when the day is short', () => {
  expect(height(481) - height(480)).toBeCloseTo(height(480) - height(479), 3);
});

it('says how long it stays light or dark', () => {
  expect(lightText(1080, 390, 1170)).toBe('1 h 30 min of light left');
  expect(lightText(1140, 390, 1170)).toBe('30 min of light left');
  expect(lightText(1170, 390, 1170)).toBe('11 h until sunrise');
  expect(lightText(330, 390, 1170)).toBe('1 h until sunrise');
});

it('writes the time', () => {
  expect([0, 725, 1080, 1439].map(timeText)).toEqual([
    '12:00 AM',
    '12:05 PM',
    '6:00 PM',
    '11:59 PM',
  ]);
});
