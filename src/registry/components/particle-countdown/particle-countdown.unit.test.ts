import { expect, it } from 'vitest';
import { resettle, settle, spotsIn, throwAll } from './particle-countdown.grains';
import { leftInWords, partsLeft } from './particle-countdown.time';

const day = 86_400_000;
const random = () => 0.5;
const digits = (left: number, days: boolean) =>
  partsLeft(left, days)
    .map((part) => part.digits)
    .join(':');

it('cuts the time into parts, and never goes below nothing', () => {
  expect(digits(2 * day + 3_661_000, true)).toBe('02:01:01:01');
  expect(digits(2 * day + 3_661_000, false)).toBe('49:01:01');
  expect(digits(-5, true)).toBe('00:00:00:00');
});

it('says the time in words', () => {
  expect(leftInWords(day + 2 * 3_600_000)).toBe('1 day, 2 hours left');
  expect(leftInWords(61_000)).toBe('2 minutes left');
  expect(leftInWords(0)).toBe('now');
});

it('finds the filled spots of a picture', () => {
  const data = Array.from({ length: 4 * 4 * 4 }, () => 0);
  data[(1 * 4 + 1) * 4 + 3] = 255;
  expect(spotsIn(data, 4, 4, 2)).toEqual([{ x: 1, y: 1 }]);
});

it('always has one grain for each place, and brings all of them home', () => {
  let grains = resettle([], [{ x: 10, y: 10 }], random);
  grains = resettle(
    grains,
    [
      { x: 0, y: 0 },
      { x: 20, y: 0 },
      { x: 40, y: 0 },
    ],
    random,
  );
  expect(grains).toHaveLength(3);
  throwAll(grains, { x: 20, y: 20 }, 600, random);
  expect(settle(grains, 1 / 60)).toBe(true);
  for (let step = 0; step < 400; step += 1) settle(grains, 1 / 60);
  expect(grains.map(({ x, y }) => [x, y])).toEqual([
    [0, 0],
    [20, 0],
    [40, 0],
  ]);
});
