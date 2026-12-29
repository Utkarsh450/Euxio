import { describe, expect, it } from 'vitest';
import { barPath, CELL, centerOf, nearness, tabAt, widthOf } from './liquid-tabs.shape';

const start = (x: number) => Number(/L([\d.]+) 0C/.exec(barPath(widthOf(3), x, 0))?.[1]);

describe('tabAt', () => {
  it('finds the closest tab and never leaves the bar', () => {
    for (const index of [0, 1, 2, 3]) expect(tabAt(centerOf(index), 4)).toBe(index);
    expect(tabAt(centerOf(1) + CELL * 0.4, 4)).toBe(1);
    expect(tabAt(centerOf(1) + CELL * 0.6, 4)).toBe(2);
    expect(tabAt(-500, 4)).toBe(0);
    expect(tabAt(5000, 4)).toBe(3);
  });
});

describe('nearness', () => {
  it('is 1 on the tab and 0 on its neighbors', () => {
    expect(nearness(centerOf(2), 2)).toBe(1);
    expect(nearness(centerOf(1), 2)).toBe(0);
    expect(nearness(centerOf(2) - CELL * 0.3, 2)).toBeCloseTo(0.5);
  });
});

describe('barPath', () => {
  it('is one closed line that starts its dip left of the bead', () => {
    const path = barPath(widthOf(4), centerOf(1), 0);
    expect(path).toMatch(/^M20 0L82 0C/);
    expect(path.endsWith('Z')).toBe(true);
    expect(path).not.toContain('NaN');
  });

  it('moves only the lowest point when it leans', () => {
    expect(barPath(296, 118, 6)).toContain('124 31C');
    expect(barPath(296, 118, 6)).toContain('L82 0C');
  });

  it('never cuts into the round corners at the first and last tab', () => {
    expect(start(centerOf(0))).toBeGreaterThanOrEqual(20);
    expect(centerOf(2) + 36).toBeLessThanOrEqual(widthOf(3) - 20);
  });
});
