import { expect, it } from 'vitest';
import { freePlace, handsOf, timeIn } from './clock-widget.logic';

const noon = Date.UTC(2027, 0, 14, 12, 0, 30);

it('knows the time in other places', () => {
  expect(timeIn(noon, 'UTC')).toEqual({ hours: 12, minutes: 0, seconds: 30 });
  expect(timeIn(noon, 'Asia/Kolkata')).toEqual({ hours: 17, minutes: 30, seconds: 30 });
});

it('points at three, and never turns back when a minute is over', () => {
  expect(handsOf({ hours: 3, minutes: 0, seconds: 0 }).hour).toBe(90);
  expect(handsOf({ hours: 3, minutes: 15, seconds: 0 }).minute % 360).toBe(90);
  const [before, after] = [
    handsOf({ hours: 3, minutes: 0, seconds: 59 }),
    handsOf({ hours: 3, minutes: 1, seconds: 0 }),
  ];
  expect(after.second - before.second).toBe(6);
});

it('keeps the name of the city clear of both hands', () => {
  expect(freePlace(300, 60)).toBe('bottom');
  expect(freePlace(180, 60)).toBe('top');
  expect(freePlace(180, 0)).toBe('right');
  expect(freePlace(200, 380)).toBe('right');
  const angles = { bottom: 180, top: 0, right: 90, left: 270 };
  for (let hour = 0; hour < 360; hour += 7) {
    for (let minute = 0; minute < 360; minute += 6) {
      const angle = angles[freePlace(hour, minute)];
      for (const hand of [hour, minute]) {
        const apart = Math.abs(hand - angle) % 360;
        expect(Math.min(apart, 360 - apart)).toBeGreaterThanOrEqual(45);
      }
    }
  }
});
