import { describe, expect, it } from 'vitest';
import { beyond, toRatio, toValue } from './elastic-slider.math';

const percent = { min: 0, max: 100, step: 1 };

describe('toRatio', () => {
  it('places a value on the bar', () => {
    expect(toRatio(25, percent)).toBe(0.25);
    expect(toRatio(0, { min: -10, max: 10, step: 1 })).toBe(0.5);
    expect(toRatio(400, percent)).toBe(1);
    expect(toRatio(5, { min: 5, max: 5, step: 1 })).toBe(0);
  });
});

describe('toValue', () => {
  it('snaps to the closest step', () => {
    expect(toValue(0.51, { ...percent, step: 25 })).toBe(50);
    expect(toValue(0.3, { min: 0, max: 1, step: 0.1 })).toBe(0.3);
  });

  it('never leaves the range, even when the last step does not fit', () => {
    expect(toValue(1, { min: 0, max: 10, step: 4 })).toBeLessThanOrEqual(10);
    expect(toValue(-3, percent)).toBe(0);
    expect(toValue(3, percent)).toBe(100);
  });
});

describe('beyond', () => {
  it('is zero on the bar and signed past its ends', () => {
    expect(beyond(50, 0, 100)).toBe(0);
    expect(beyond(-12, 0, 100)).toBe(-12);
    expect(beyond(130, 0, 100)).toBe(30);
  });
});
