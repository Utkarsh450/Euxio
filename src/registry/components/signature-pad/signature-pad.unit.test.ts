import { describe, expect, it } from 'vitest';
import {
  addInk,
  lineWidths,
  signatureToSvg,
  strokePath,
  toPad,
  visibleInk,
} from './signature-pad.ink';
import type { InkPoint } from './signature-pad.types';

const line = (step: number) =>
  Array.from({ length: 12 }, (_, index) => ({ x: index * step, y: 10, time: index * 10 }));

describe('ink', () => {
  it('gets thinner with speed, but never disappears', () => {
    const slow = lineWidths(line(0.5), 4).at(-1) ?? 0;
    const fast = lineWidths(line(60), 4).at(-1) ?? 0;
    expect(slow).toBeGreaterThan(3.5);
    expect(fast).toBeLessThan(slow);
    expect(fast).toBeGreaterThan(1.3);
  });

  it('draws a closed shape for a line, a dot for a tap and nothing for no points', () => {
    expect(strokePath(line(5), 4)).toMatch(/^M.*Z$/);
    expect(strokePath([{ x: 5, y: 5, time: 0 }], 4)).toContain('a2.4 2.4');
    expect(strokePath([], 4)).toBe('');
  });

  it('survives repeated points', () => {
    const point = { x: 5, y: 5, time: 0 };
    expect(strokePath([point, point, { x: 9, y: 9, time: 5 }], 4)).not.toMatch(/NaN|Infinity/);
  });
});

it('takes ink back from the end', () => {
  const strokes = [line(1), line(2)];
  expect(visibleInk(strokes, 1)).toBe(strokes);
  expect(visibleInk(strokes, 0.75).map(({ length }) => length)).toEqual([12, 6]);
  expect(visibleInk(strokes, 0)).toEqual([]);
});

it('keeps the shape at any size', () => {
  const box = { left: 10, top: 20, width: 640, height: 352 };
  expect(toPad({ x: 330, y: 196, time: 1 }, box)).toEqual({ x: 160, y: 88, time: 1 });
});

it('exports a picture', () => {
  expect(signatureToSvg([line(3)], 'navy')).toMatch(/^<svg .*fill="navy"><path d="M.*"\/><\/svg>$/);
});

describe('addInk', () => {
  it('leaves out tiny shakes but keeps real movement', () => {
    const points: InkPoint[] = [];
    addInk(points, { x: 10, y: 10, time: 0 });
    addInk(points, { x: 10.5, y: 9.8, time: 8 });
    expect(points).toHaveLength(1);
    addInk(points, { x: 20, y: 10, time: 16 });
    expect(points).toEqual([
      { x: 10, y: 10, time: 0 },
      { x: 16, y: 10, time: 16 },
    ]);
  });
});
