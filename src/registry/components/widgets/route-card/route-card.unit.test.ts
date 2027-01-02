import { expect, it } from 'vitest';
import { placeAt, pointsOf, roundly, stepsFrom, wayLength } from './route-card.way';
import type { RouteLeg } from './route-card.types';

const start = [0, 0] as const;
const legs: readonly RouteLeg[] = [
  { to: [0, 100], street: 'First' },
  { to: [80, 100], street: 'Second' },
  { to: [80, 200], street: 'Third' },
];
const points = pointsOf(start, legs);

it('says the next turn, and the one after it', () => {
  expect(stepsFrom(start, legs, 40)).toEqual([
    { turn: 'right', distance: 60, street: 'Second' },
    { turn: 'left', distance: 140, street: 'Third' },
  ]);
  expect(stepsFrom(start, legs, 200)).toEqual([
    { turn: 'arrive', distance: 80, street: 'Third' },
    null,
  ]);
  expect(stepsFrom(start, legs, 900)[0].distance).toBe(0);
});

it('drives through the corners without a jump', () => {
  let last = placeAt(points, 0);
  for (let way = 0.5; way <= wayLength(points); way += 0.5) {
    const now = placeAt(points, way);
    expect(Math.hypot(now.at[0] - last.at[0], now.at[1] - last.at[1])).toBeLessThan(0.51);
    expect(Math.abs(now.heading - last.heading)).toBeLessThan(0.15);
    last = now;
  }
  expect(last.at).toEqual([80, 200]);
  expect(placeAt(points, 140).heading).toBeCloseTo(Math.PI / 2);
});

it('rounds as people do', () => {
  expect([4, 87, 312, 680].map(roundly)).toEqual([0, 90, 300, 700]);
});
