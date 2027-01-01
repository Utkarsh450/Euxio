import { expect, it } from 'vitest';
import { pullTo } from './magnetic.pull';

const button = { left: 100, top: 100, width: 100, height: 40 };

it('leans toward the pointer, and does not feel it from far away', () => {
  const near = pullTo(190, 110, button, 50, 0.4);
  expect(near.x).toBeGreaterThan(8);
  expect(near.y).toBeLessThan(0);
  expect(pullTo(150, 120, button, 50, 0.4)).toEqual({ x: 0, y: 0 });
  expect(Math.abs(pullTo(260, 120, button, 50, 0.4).x)).toBe(0);
});

it('begins softly at the end of its reach, and never goes too far', () => {
  expect(pullTo(249, 120, button, 50, 0.4).x).toBeLessThan(0.2);
  expect(pullTo(890, 120, { ...button, width: 1500 }, 50, 1).x).toBeLessThan(22.01);
});
