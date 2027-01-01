import { expect, it } from 'vitest';
import { edgeAt, END, flightOf, roomAt, SWEEP } from './dust-away.motion';

const look = { width: 300, from: 'left', wind: 1 } as const;
const grain = { x: 150, y: 20, color: 'red', chance: 0.5, other: 0.5 };

it('lets every grain go, and has none left at the end', () => {
  for (const x of [0, 150, 300]) {
    for (const chance of [0, 1]) {
      const one = { ...grain, x, chance, other: chance };
      expect(flightOf(one, 0, look)).toBeNull();
      expect(flightOf(one, END, look)).toBeNull();
    }
  }
  expect(edgeAt(SWEEP)).toBeGreaterThan(1);
});

it('begins where the grain was, and blows with the wind', () => {
  const start = flightOf(grain, 0.34, look);
  expect(Math.hypot((start?.x ?? 0) - 150, (start?.y ?? 0) - 20)).toBeLessThan(6);
  const right = flightOf(grain, 0.8, look);
  const left = flightOf(grain, 0.8, { ...look, from: 'right' });
  expect(right?.x).toBeGreaterThan(150);
  expect(left?.x).toBeLessThan(150);
});

it('closes its place only when the thing is nearly gone', () => {
  expect(roomAt(0)).toBe(1);
  expect(roomAt(0.4)).toBe(1);
  expect(roomAt(END)).toBe(0);
});
