import { describe, expect, it } from 'vitest';
import {
  areaPath,
  heightAt,
  linePath,
  mix,
  resample,
  shownLabels,
  toHeights,
} from './area-chart.curve';

describe('the curve', () => {
  it('fits all series under the same top', () => {
    const [low, high] = toHeights([
      [0, 50],
      [100, -5],
    ]);
    expect(high?.[0]).toBeGreaterThan(0.85);
    expect(high?.[0]).toBeLessThan(1);
    expect(low?.[1]).toBeCloseTo((high?.[0] ?? 0) / 2);
    expect(high?.[1]).toBe(0);
    expect(toHeights([[0, 0]])).toEqual([[0, 0]]);
  });

  it('goes through every point and never beyond them', () => {
    const values = [0.2, 0.9, 0.9, 0.1, 0.5];
    values.forEach((value, index) => expect(heightAt(values, index / 4)).toBeCloseTo(value));
    for (let place = 0; place <= 1; place += 0.01) {
      expect(heightAt(values, place)).toBeGreaterThanOrEqual(0.1 - 1e-9);
      expect(heightAt(values, place)).toBeLessThanOrEqual(0.9 + 1e-9);
    }
    expect(heightAt(values, 7)).toBeCloseTo(0.5);
    expect(heightAt([], 0.5)).toBe(0);
  });

  it('draws a path, also for one value', () => {
    expect(linePath([0, 1])).toBe('M0,100C33.33,66.67 66.67,33.33 100,0');
    expect(linePath([0.5])).toBe('M0,50L100,50');
    expect(areaPath([0, 1])).toMatch(/L100,100L0,100Z$/);
  });

  it('can change into a curve with another number of points', () => {
    const line = resample([0, 1], 5);
    [0, 0.25, 0.5, 0.75, 1].forEach((value, index) => expect(line[index]).toBeCloseTo(value));
    expect(mix([0, 1], [1, 3], 0.5)).toEqual([0.5, 2]);
  });
});

it('names about five places along the bottom', () => {
  expect(shownLabels(3)).toEqual([0, 1, 2]);
  expect(shownLabels(90)).toEqual([0, 22, 45, 67, 89]);
});
