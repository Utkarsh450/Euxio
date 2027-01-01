import { expect, it } from 'vitest';
import {
  angleOf,
  formatTime,
  nextSpeed,
  SPEED,
  timeAfterTurn,
  turnBetween,
} from './music-card.turn';

it('measures angles around the middle', () => {
  expect(angleOf(10, 0)).toBe(0);
  expect(angleOf(0, 10)).toBe(90);
});

it.each([
  [170, -170, 20],
  [-170, 170, -20],
  [10, 40, 30],
])('turns the short way from %i to %i', (from, to, turn) => {
  expect(turnBetween(from, to)).toBe(turn);
});

it('moves the song with the record and stops at both ends', () => {
  expect(timeAfterTurn(30, 360, 100)).toBe(42);
  expect(timeAfterTurn(30, -180, 100)).toBe(24);
  expect(timeAfterTurn(5, -3600, 100)).toBe(0);
  expect(timeAfterTurn(95, 3600, 100)).toBe(100);
});

it('gets to its speed bit by bit and never past it', () => {
  const first = nextSpeed(0, SPEED, 1 / 60);
  expect(first).toBeGreaterThan(0);
  expect(first).toBeLessThan(SPEED * 0.1);
  expect(nextSpeed(0, SPEED, 60)).toBeCloseTo(SPEED);
});

it('writes minutes and seconds', () => {
  expect(formatTime(78.9)).toBe('1:18');
  expect(formatTime(5)).toBe('0:05');
});
