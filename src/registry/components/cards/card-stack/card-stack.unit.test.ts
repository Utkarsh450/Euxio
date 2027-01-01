import { describe, expect, it } from 'vitest';
import { cardPlacement, depthOf, swipeStep, wrapIndex } from './card-stack.layout';

it('wraps at both ends', () => {
  expect(wrapIndex(4, 4)).toBe(0);
  expect(wrapIndex(-1, 4)).toBe(3);
  expect(wrapIndex(-9, 4)).toBe(3);
});

it('counts depth from the front card', () => {
  expect([0, 1, 2, 3].map((position) => depthOf(position, 2, 4))).toEqual([2, 3, 0, 1]);
});

describe('cardPlacement', () => {
  it('puts deeper cards further back, and hides the ones past the fourth', () => {
    expect(cardPlacement(0, 1, true)).toMatchObject({ x: '0%', scale: 1, opacity: 1 });
    expect(cardPlacement(2, 1, true).scale).toBeLessThan(cardPlacement(1, 1, true).scale);
    expect(cardPlacement(3, 1, true).opacity).toBe(1);
    expect(cardPlacement(4, 1, true).opacity).toBe(0);
  });

  it('can be flat', () => {
    expect(cardPlacement(0, 1, false).skewY).toBe(0);
  });
});

it.each([
  [-80, 0, 1],
  [80, 0, -1],
  [-20, -900, 1],
  [20, 900, -1],
  [20, 50, 0],
])('a swipe of %i at speed %i moves by %i', (distance, speed, step) => {
  expect(swipeStep(distance, speed)).toBe(step);
});
