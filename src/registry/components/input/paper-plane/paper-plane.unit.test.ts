import { describe, expect, it } from 'vitest';
import { flightAt, HEIGHT, pointsAt, WIDTH } from './paper-plane.folds';

const numbers = (points: string) => points.split(/[ ,]/).map(Number);

describe('pointsAt', () => {
  it('starts as a full sheet', () => {
    const points = pointsAt('sheet', 0);
    for (const corner of [
      `0.00,0.00`,
      `${WIDTH}.00,0.00`,
      `${WIDTH}.00,${HEIGHT}.00`,
      `0.00,${HEIGHT}.00`,
    ]) {
      expect(points).toContain(corner);
    }
  });

  it('folds without a jump between the steps', () => {
    for (const part of ['sheet', 'left', 'right'] as const) {
      const before = numbers(pointsAt(part, 0.999));
      const after = numbers(pointsAt(part, 1.001));
      before.forEach((value, index) =>
        expect(Math.abs(value - (after[index] ?? 0))).toBeLessThan(1),
      );
    }
  });

  it('is the same on both sides of the middle', () => {
    const left = numbers(pointsAt('left', 1.4)).filter((_, index) => index % 2 === 0);
    const right = numbers(pointsAt('right', 1.4)).filter((_, index) => index % 2 === 0);
    left.forEach((x, index) => expect(x + (right[index] ?? 0)).toBeCloseTo(WIDTH, 1));
  });

  it('stays in its limits', () => {
    expect(pointsAt('sheet', -1)).toBe(pointsAt('sheet', 0));
    expect(pointsAt('sheet', 7)).toBe(pointsAt('sheet', 2));
  });
});

describe('flightAt', () => {
  it('starts in place, dips back, and leaves up and to the right', () => {
    expect(flightAt(0)).toEqual({ x: 0, y: 0, turn: 62 });
    expect(flightAt(0.12).x).toBeLessThan(0);
    expect(flightAt(1).x).toBeGreaterThan(WIDTH);
    expect(flightAt(1).y).toBeLessThan(-200);
  });
});
