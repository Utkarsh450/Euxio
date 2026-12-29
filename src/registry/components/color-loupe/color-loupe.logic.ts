import type { Color } from '@/registry/core/color';

/** What the loupe needs from a picture. `ImageData` fits. */
export interface Pixels {
  width: number;
  height: number;
  data: ArrayLike<number>;
}
export interface Point {
  x: number;
  y: number;
}

const between = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Turns a place from 0 to 1 into a pixel of the picture. */
export const pixelAt = ({ width, height }: Pixels, { x, y }: Point): Point => ({
  x: between(Math.floor(x * width), 0, width - 1),
  y: between(Math.floor(y * height), 0, height - 1),
});

/** Outside the picture there is no color. */
export function colorOf({ width, height, data }: Pixels, { x, y }: Point): Color | null {
  if (x < 0 || y < 0 || x >= width || y >= height) return null;
  const at = (y * width + x) * 4;
  return [data[at] ?? 0, data[at + 1] ?? 0, data[at + 2] ?? 0];
}

/** The largest part from the middle of a picture that has this ratio. */
export function middleOf(width: number, height: number, ratio = width / height) {
  const wide = Math.min(width, height * ratio);
  const high = Math.min(height, width / ratio);
  return { x: (width - wide) / 2, y: (height - high) / 2, width: wide, height: high };
}

/** One arrow key moves one pixel, with Shift ten. */
export function stepOf(key: string, far: boolean): Point | null {
  const by = far ? 10 : 1;
  if (key === 'ArrowLeft') return { x: -by, y: 0 };
  if (key === 'ArrowRight') return { x: by, y: 0 };
  if (key === 'ArrowUp') return { x: 0, y: -by };
  if (key === 'ArrowDown') return { x: 0, y: by };
  return null;
}

/** From one pixel to another, as a place from 0 to 1 in the middle of it. */
export function movedBy(pixels: Pixels, from: Point, step: Point): Point {
  const pixel = pixelAt(pixels, from);
  return {
    x: (between(pixel.x + step.x, 0, pixels.width - 1) + 0.5) / pixels.width,
    y: (between(pixel.y + step.y, 0, pixels.height - 1) + 0.5) / pixels.height,
  };
}

/** The newest color comes first, and none is there twice. */
export const keepColor = (colors: readonly string[], color: string, max: number) =>
  [color, ...colors.filter((other) => other !== color)].slice(0, max);

/** "#2563EB" as three numbers. */
export function colorFrom(hex: string): Color {
  const part = (at: number) => Number.parseInt(hex.slice(at, at + 2), 16) || 0;
  return [part(1), part(3), part(5)];
}
