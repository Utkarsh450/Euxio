import { expect, it } from 'vitest';
import { skyAt, sunHeight, timeText } from './sun-slider.sky';

const at = (minutes: number) => sunHeight(minutes, 360, 1080);

it('rises, stands highest at noon, and is below the horizon at night', () => {
  expect(at(360)).toBeCloseTo(0);
  expect(at(720)).toBeCloseTo(1);
  expect(at(1080)).toBeCloseTo(0);
  expect(at(0)).toBeCloseTo(-1);
  // The night has no seam at midnight.
  expect(at(1439)).toBeCloseTo(at(0), 1);
});

it('has stars only in the dark, and a warm sun only when it is low', () => {
  expect(skyAt(1)).toMatchObject({ dark: 0, warm: 0 });
  expect(skyAt(-1)).toMatchObject({ dark: 1 });
  expect(skyAt(0.05).warm).toBeGreaterThan(0.8);
});

const red = (height: number) => Number(/\d+/.exec(skyAt(height).low)?.[0]);

it('changes its colors without a jump', () => {
  for (let height = -1; height < 1; height += 0.01) {
    expect(Math.abs(red(height) - red(height + 0.01))).toBeLessThan(12);
  }
});

it('writes the time', () => {
  expect([0, 725, 1080, 1439].map(timeText)).toEqual([
    '12:00 AM',
    '12:05 PM',
    '6:00 PM',
    '11:59 PM',
  ]);
});
