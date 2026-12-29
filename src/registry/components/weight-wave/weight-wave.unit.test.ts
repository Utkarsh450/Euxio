import { expect, it } from 'vitest';
import {
  approach,
  idleStrength,
  restingWeight,
  spread,
  strengthAt,
  PULSE_LIFE,
  pulseStrength,
} from './weight-wave.math';

it('is strongest under the pointer and gone at the end of its reach', () => {
  expect(strengthAt(0, 100)).toBe(1);
  expect(strengthAt(50, 100)).toBeCloseTo(0.5);
  expect(strengthAt(-50, 100)).toBe(strengthAt(50, 100));
  expect(strengthAt(100, 100)).toBe(0);
  expect(strengthAt(5, 0)).toBe(0);
});

it('lets the slow wave come and go without a jump', () => {
  for (const part of [0, 0.5, 1]) {
    // The end of one round is as quiet as the start of the next.
    expect(idleStrength(part, 0)).toBe(0);
    expect(idleStrength(part, 4.999)).toBeCloseTo(0, 2);
    const values = Array.from({ length: 500 }, (_, at) => idleStrength(part, at / 100));
    expect(Math.max(...values)).toBeGreaterThan(0.7);
    const steps = values.slice(1).map((value, at) => Math.abs(value - (values[at] ?? 0)));
    expect(Math.max(...steps)).toBeLessThan(0.02);
  }
});

it('comes closer at the same speed at any frame rate, and never goes past', () => {
  const twice = approach(approach(0, 1, 0.01), 1, 0.01);
  expect(approach(0, 1, 0.02)).toBeCloseTo(twice);
  expect(approach(0, 1, 9)).toBeLessThanOrEqual(1);
});

it('sets letters of any weight side by side, in the middle of their room', () => {
  const sizes = [0, 12, 24].map((left) => ({ left, light: 10, bold: 20 }));
  expect(spread(sizes, [0, 0, 0], 36)).toEqual([3, 1, -1]);
  // 10 + 20 + 10 is wider than the room, so the word reaches over both ends equally.
  expect(spread(sizes, [0, 1, 0], 36)).toEqual([-2, -4, 4]);
  expect(restingWeight([300, 800])).toBe(475);
});

it('sends a ring outward from a tap, and lets it fade', () => {
  expect(pulseStrength(0, 0, 100)).toBe(1);
  expect(pulseStrength(390, 0.5, 100)).toBeGreaterThan(pulseStrength(0, 0.5, 100));
  expect(pulseStrength(780, 1, 100)).toBeLessThan(pulseStrength(390, 0.5, 100));
  expect(pulseStrength(0, PULSE_LIFE, 100)).toBe(0);
});
