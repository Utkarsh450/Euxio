import { describe, expect, it } from 'vitest';
import { formatCompact, usageShares } from './usage-meter.shares';

const part = (value: number) => ({ id: String(value), label: 'Part', value });

describe('usageShares', () => {
  it('leaves room for what is free', () => {
    expect(usageShares([part(50), part(25)], 100)).toEqual({
      used: 75,
      left: 25,
      shares: [0.5, 0.25],
      free: 0.25,
    });
  });

  it('fills the bar past the limit', () => {
    expect(usageShares([part(150), part(50)], 100)).toEqual({
      used: 200,
      left: -100,
      shares: [0.75, 0.25],
      free: 0,
    });
  });

  it('handles nothing and wrong numbers', () => {
    expect(usageShares([part(0), part(-5)], 0)).toMatchObject({ used: 0, shares: [0, 0], free: 0 });
  });
});

it('shortens large numbers', () => {
  expect(formatCompact(165_000)).toBe('165K');
  expect(formatCompact(1_250_000)).toBe('1.3M');
});
