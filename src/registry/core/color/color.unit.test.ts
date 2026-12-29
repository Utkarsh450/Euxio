import { expect, it } from 'vitest';
import { contrastOf, formatColor, layOver, type Color } from '.';

const blue: Color = [37, 99, 235];

it.each([
  ['hex', '#2563EB'],
  ['rgb', 'rgb(37 99 235)'],
  ['hsl', 'hsl(221 83% 53%)'],
  ['oklch', 'oklch(54.6% 0.215 262.9)'],
] as const)('writes a color as %s', (format, text) => {
  expect(formatColor(blue, format)).toBe(text);
});

it('gives gray no hue', () => {
  expect(formatColor([128, 128, 128], 'hsl')).toBe('hsl(0 0% 50%)');
  expect(formatColor([255, 255, 255], 'oklch')).toBe('oklch(100% 0 0)');
});

it('measures contrast like the accessibility guidelines, in both directions', () => {
  expect(contrastOf([0, 0, 0], [255, 255, 255])).toBeCloseTo(21);
  expect(contrastOf([118, 118, 118], [255, 255, 255])).toBeCloseTo(4.54, 2);
  expect(contrastOf(blue, blue)).toBe(1);
});

it('mixes a see-through color with what is below', () => {
  expect(layOver([0, 0, 0], 0.5, [255, 255, 255])).toEqual([127.5, 127.5, 127.5]);
});
