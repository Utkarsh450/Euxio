import { expect, it } from 'vitest';
import { angleTo, shortWay, strengthAt } from './glow-border.light';

const area = { x: 100, y: 100, width: 100, height: 100 };

it.each([
  ['above', { x: 150, y: 0 }, 0],
  ['right', { x: 300, y: 150 }, 90],
  ['below', { x: 150, y: 300 }, 180],
])('points at a pointer %s', (_name, pointer, angle) => {
  expect(angleTo(pointer, area)).toBeCloseTo(angle);
});

it('is brightest on the card and gone at the reach', () => {
  expect(strengthAt({ x: 150, y: 150 }, area, 50)).toBe(1);
  expect(strengthAt({ x: 225, y: 150 }, area, 50)).toBeCloseTo(0.5);
  expect(strengthAt({ x: 250, y: 150 }, area, 50)).toBe(0);
  expect(strengthAt({ x: 201, y: 150 }, area, 0)).toBe(0);
});

it('never turns more than half a circle', () => {
  expect(shortWay(350, 10)).toBe(370);
  expect(shortWay(10, 350)).toBe(-10);
  for (let from = -720; from <= 720; from += 45) {
    for (let to = 0; to < 360; to += 30) {
      expect(Math.abs(shortWay(from, to) - from)).toBeLessThanOrEqual(180);
    }
  }
});
