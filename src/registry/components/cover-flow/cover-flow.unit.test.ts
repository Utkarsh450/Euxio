import { describe, expect, it } from 'vitest';
import { clamp, coverPlace, resist, restingPlace } from './cover-flow.place';

describe('cover flow', () => {
  it('puts the front cover flat in the middle, and the others at both sides alike', () => {
    expect(coverPlace(0, 48)).toMatchObject({ x: 0, z: -0, opacity: 1, dim: 0 });
    const [left, right] = [coverPlace(-1, 48), coverPlace(1, 48)];
    expect(left.x).toBe(-right.x);
    expect(left.rotateY).toBe(48);
    expect(right.rotateY).toBe(-48);
    expect(coverPlace(2, 48).x).toBeGreaterThan(right.x);
    expect(coverPlace(2, 48).z).toBeLessThan(right.z);
  });

  it('moves without a jump from one place to the next', () => {
    let before = coverPlace(-3, 48).x;
    for (let offset = -3; offset <= 3; offset += 0.02) {
      const { x } = coverPlace(offset, 48);
      expect(Math.abs(x - before)).toBeLessThan(1.5);
      before = x;
    }
  });

  it('rests on a real cover, further away after a flick', () => {
    expect(restingPlace(1.4, 0, 5)).toBe(1);
    expect(restingPlace(1.4, 5, 5)).toBe(3);
    expect(restingPlace(1, -40, 5)).toBe(0);
    expect(restingPlace(4, 40, 5)).toBe(4);
    expect(clamp(3, 0)).toBe(0);
  });

  it('stretches past the ends, but never far', () => {
    expect(resist(2.5, 5)).toBe(2.5);
    expect(resist(-1, 5)).toBeLessThan(0);
    expect(resist(-50, 5)).toBeGreaterThan(-0.7);
  });
});
