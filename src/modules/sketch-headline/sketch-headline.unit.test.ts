import { describe, expect, it } from 'vitest';
import { takesWax } from './sketch.crayon';
import { arrow, resample, ring, squiggle } from './sketch.path';
import { poseAt } from './sketch.pose';
import { progress, writeScript } from './sketch.script';

const box = { x: 100, y: 200, width: 120, height: 50 };

describe('the drawing', () => {
  it('moves at an even speed, also around corners', () => {
    const line = resample([
      { x: 0, y: 0 },
      { x: 5, y: 0 },
      { x: 5, y: 5 },
    ]);
    expect(line).toEqual([
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 4, y: 0 },
      { x: 5, y: 1 },
      { x: 5, y: 3 },
      { x: 5, y: 5 },
    ]);
  });

  it('goes all the way around the first word', () => {
    const points = ring(box);
    expect(Math.min(...points.map(({ x }) => x))).toBeLessThan(box.x);
    expect(Math.max(...points.map(({ x }) => x))).toBeGreaterThan(box.x + box.width);
  });

  it('keeps the arrow on a narrow screen', () => {
    const points = arrow({ ...box, x: 220, y: 90 }, 375);
    expect(Math.min(...points.map(({ y }) => y))).toBeGreaterThanOrEqual(14);
    expect(Math.max(...points.map(({ x }) => x))).toBeLessThanOrEqual(375 - 14);
  });

  it('underlines the last word', () => {
    expect(Math.min(...squiggle(box).map(({ y }) => y))).toBeGreaterThan(box.y + box.height * 0.8);
  });

  it('wipes away every line it drew, and wider than it was', () => {
    const { steps, drawn, length } = writeScript({ ring: box, arrow: box, line: box }, 800);
    const lines = steps.filter(({ width }) => width > 0);
    const [drawings, wipes] = [lines.slice(0, 3), lines.slice(3)];
    expect(wipes.map(({ points }) => points.length)).toEqual(
      drawings.map(({ points }) => points.length),
    );
    wipes.forEach(({ width }, at) => expect(width).toBeGreaterThan(2 * (drawings[at]?.width ?? 0)));
    expect(drawings.map((step) => progress(step, drawn))).toEqual([1, 1, 1]);
    expect(length).toBeGreaterThan(steps.at(-1)?.end ?? Infinity);
  });

  it('shows one mascot at a time, and nobody while the drawing is admired', () => {
    const script = writeScript({ ring: box, arrow: box, line: box }, 800);
    expect(poseAt(script, 'painter', script.drawn / 2)?.shown).toBe(1);
    expect(poseAt(script, 'eraser', script.drawn / 2)).toBeNull();
    expect(poseAt(script, 'painter', script.drawn + 1500)).toBeNull();
    expect(poseAt(script, 'eraser', script.drawn + 1500)).toBeNull();
    expect(poseAt(script, 'eraser', script.length - 2500)?.shown).toBe(1);
  });

  it('leaves more paper showing at the edge of a crayon line', () => {
    const places = Array.from({ length: 2000 }, (_, at) => at);
    const wax = (distance: number) =>
      places.filter((at) => takesWax(at % 50, Math.floor(at / 50), distance)).length;
    expect(wax(0)).toBeGreaterThan(1600);
    expect(wax(0.95)).toBeLessThan(wax(0) * 0.7);
  });
});
