import { expect, it } from 'vitest';
import { aimOf, arcAt, fedOf, frontAfter, missOf } from './coin-toss.flight';

const faces = [
  { id: 'left', x: 50, y: 50, size: 80 },
  { id: 'right', x: 250, y: 50, size: 80 },
];
const hand = { x: 150, y: 350 };

it('helps a throw that is nearly right, and lets a bad one miss', () => {
  expect(aimOf(hand, { x: -100, y: -300 }, faces)?.id).toBe('left');
  expect(aimOf(hand, { x: 60, y: -250 }, faces)?.id).toBe('right');
  expect(aimOf(hand, { x: 300, y: -100 }, faces)).toBeNull();
  expect(aimOf(hand, { x: 0, y: 300 }, faces)).toBeNull();
});

it('feeds a face the coin is held over', () => {
  expect(fedOf({ x: 60, y: 70 }, faces)?.id).toBe('left');
  expect(fedOf(hand, faces)).toBeNull();
});

it('flies in an arc, and a miss stays on the wall', () => {
  expect(arcAt(hand, { x: 50, y: 50 }, 0, 90)).toEqual({ x: 150, y: 350, deep: 0 });
  expect(arcAt(hand, { x: 50, y: 50 }, 1, 90).y).toBeCloseTo(50);
  expect(arcAt(hand, { x: 50, y: 50 }, 0.5, 90).y).toBeCloseTo(110);
  expect(missOf(hand, { x: 900, y: -100 }, 300)).toEqual({ x: 270, y: 70 });
});

it('comes to rest with its front to you', () => {
  for (const turn of [0.1, 4, 7, 20]) {
    const end = frontAfter(turn, 1);
    expect(end).toBeGreaterThanOrEqual(turn);
    expect(Math.cos(end)).toBeCloseTo(1);
  }
});
