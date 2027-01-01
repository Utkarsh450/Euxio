import { expect, it } from 'vitest';
import { approach, fall, fallOf, makeDrops } from './weather-card.fall';
import { clockOf, curveOf, heightOf, hourly, temperatureAt } from './weather-card.math';

const pieces = (path: string) => path.match(/C/g)?.length;

it('finds temperatures between two readings', () => {
  expect(temperatureAt([0, 23], 5)).toBe(5);
  expect(temperatureAt([10, 20, 30], 23)).toBe(30);
  expect(temperatureAt([10, 20], 99)).toBe(20);
  expect(temperatureAt([], 5)).toBe(0);
  expect(hourly([7])).toEqual(Array.from({ length: 24 }, () => 7));
});

it('puts warm hours higher than cold ones', () => {
  expect(heightOf(20, 0, 20)).toBe(12);
  expect(heightOf(0, 0, 20)).toBe(88);
  expect(heightOf(5, 5, 5)).toBe(50);
});

it('draws equally many pieces for every day, so days can turn into each other', () => {
  expect(pieces(curveOf(hourly([1, 9])))).toBe(23);
  expect(pieces(curveOf(hourly([4, 2, 8, 1])))).toBe(23);
  expect(curveOf([10, 20])).toBe('M0.00,10.00 C50.00,10.00 50.00,20.00 100.00,20.00');
});

it('writes the hour like a clock', () => {
  expect(clockOf(7)).toBe('07:00');
});

it('starts a drop at the top again', () => {
  const drop = { x: 0.5, y: 0.9, near: 1, phase: 0 };
  expect(fall(drop, 0.1, 2).y).toBeCloseTo(0.1);
  expect(makeDrops(3, () => 0.5)).toHaveLength(3);
});

it('starts and stops the rain slowly, equally fast on every screen', () => {
  const once = approach(0, 1, 0.2);
  const twice = approach(approach(0, 1, 0.1), 1, 0.1);
  expect(once).toBeCloseTo(twice);
  expect(once).toBeLessThan(0.5);
  expect(approach(0.001, 0, 0.1)).toBe(0);
  expect(fallOf.sun).toEqual({ rain: 0, snow: 0 });
});
