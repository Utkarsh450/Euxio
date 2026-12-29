import { expect, it } from 'vitest';
import { colorAt, inkOn, parseHex, pointOf, shadesOf, toHex, toHsv } from './color-wheel.math';

it.each([
  ['#abc', '#AABBCC'],
  [' 3b82f6 ', '#3B82F6'],
  ['#12345', null],
  ['blue', null],
])('reads %j as %j', (text, hex) => {
  expect(parseHex(text)).toBe(hex);
});

it.each(['#FF0000', '#7C5CFF', '#2FD6A3', '#FF6B57', '#808080', '#000000', '#FFFFFF', '#010203'])(
  'turns %s into hue and back',
  (hex) => {
    expect(toHex(toHsv(hex))).toBe(hex);
  },
);

it('puts red at the top and follows the wheel clockwise', () => {
  expect(colorAt(0, -1)).toEqual({ h: 0, s: 1 });
  expect(colorAt(1, 0)).toEqual({ h: 90, s: 1 });
  expect(colorAt(-0.5, 0)).toEqual({ h: 270, s: 0.5 });
});

it('stays on the edge when the pointer is outside', () => {
  expect(colorAt(0, 9)).toEqual({ h: 180, s: 1 });
});

it('finds the same color at the point of a color', () => {
  const { x, y } = pointOf({ h: 215, s: 0.7, v: 1 });
  expect(colorAt(x, y).h).toBeCloseTo(215);
  expect(colorAt(x, y).s).toBeCloseTo(0.7);
});

it('makes shades from light to dark, and only grays from gray', () => {
  const values = shadesOf(toHsv('#7C5CFF')).map((shade) => toHsv(shade).v);
  expect(values).toEqual(values.toSorted((a, b) => b - a));
  expect(shadesOf(toHsv('#808080')).every((shade) => toHsv(shade).s === 0)).toBe(true);
});

it('writes in black on light colors and in white on dark ones', () => {
  expect(inkOn('#FFFF00')).toBe('#000000');
  expect(inkOn('#1E1B4B')).toBe('#FFFFFF');
});
