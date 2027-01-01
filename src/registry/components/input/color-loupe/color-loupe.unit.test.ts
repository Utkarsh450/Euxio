import { expect, it } from 'vitest';
import {
  colorFrom,
  colorOf,
  keepColor,
  middleOf,
  movedBy,
  pixelAt,
  stepOf,
} from './color-loupe.logic';

/** Two pixels side by side: red and blue. */
const pixels = { width: 2, height: 1, data: [255, 0, 0, 255, 0, 0, 255, 255] };

it('finds the pixel at a place, also at the very edge', () => {
  expect(pixelAt(pixels, { x: 0.49, y: 0 })).toEqual({ x: 0, y: 0 });
  expect(pixelAt(pixels, { x: 1, y: 1 })).toEqual({ x: 1, y: 0 });
  expect(colorOf(pixels, { x: 1, y: 0 })).toEqual([0, 0, 255]);
  expect(colorOf(pixels, { x: 2, y: 0 })).toBeNull();
});

it('moves one pixel, ten with Shift, and stops at the edge', () => {
  expect(stepOf('ArrowLeft', false)).toEqual({ x: -1, y: 0 });
  expect(stepOf('ArrowDown', true)).toEqual({ x: 0, y: 10 });
  expect(stepOf('Tab', false)).toBeNull();
  expect(movedBy(pixels, { x: 0, y: 0 }, { x: 10, y: 0 })).toEqual({ x: 0.75, y: 0.5 });
});

it('puts the newest color first, once, and lets the oldest go', () => {
  expect(keepColor(['a', 'b'], 'b', 3)).toEqual(['b', 'a']);
  expect(keepColor(['a', 'b'], 'c', 2)).toEqual(['c', 'a']);
});

it('cuts the middle out of a picture', () => {
  expect(middleOf(600, 800, 1.5)).toEqual({ x: 0, y: 200, width: 600, height: 400 });
  expect(middleOf(600, 300, 1)).toEqual({ x: 150, y: 0, width: 300, height: 300 });
  expect(middleOf(600, 300)).toEqual({ x: 0, y: 0, width: 600, height: 300 });
});

it('reads a hex color', () => {
  expect(colorFrom('#2563EB')).toEqual([37, 99, 235]);
});
