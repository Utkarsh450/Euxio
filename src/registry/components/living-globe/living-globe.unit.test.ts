import { expect, it } from 'vitest';
import { isLand } from './living-globe.land';
import { dot, landDots, pointAt, shortWay, sunAt, turn } from './living-globe.sphere';

it('knows land from sea', () => {
  const land = [
    [52, 20],
    [22, 78],
    [40, -100],
    [-10, -55],
    [-25, 134],
    [5, 20],
  ] as const;
  const sea = [
    [0, -30],
    [30, -40],
    [-30, 80],
    [0, -150],
    [40, -170],
  ] as const;
  for (const [latitude, longitude] of land) expect(isLand(latitude, longitude)).toBe(true);
  for (const [latitude, longitude] of sea) expect(isLand(latitude, longitude)).toBe(false);
});

it('turns a place to the front', () => {
  const [x, y, z] = turn(pointAt(0, 90), -Math.PI / 2, 0);
  expect([x, y, z].map((part) => Math.round(part * 1000) / 1000 + 0)).toEqual([0, 0, 1]);
  const leaned = turn(pointAt(50, 0), 0, (50 * Math.PI) / 180);
  expect(leaned[2]).toBeCloseTo(1);
});

it('puts the sun above London at noon, and over the north in June', () => {
  const june = sunAt(Date.UTC(2026, 5, 21, 12));
  expect(dot(june, pointAt(23.4, 0))).toBeGreaterThan(0.999);
  // It is night on the other side.
  expect(dot(june, pointAt(0, 180))).toBeLessThan(0);
  expect(sunAt(Date.UTC(2026, 11, 21, 12))[1]).toBeLessThan(-0.39);
});

it('has enough dots to know the continents, and few enough to stay quick', () => {
  const dots = landDots();
  expect(dots.length).toBeGreaterThan(1200);
  expect(dots.length).toBeLessThan(3000);
});

it('goes the short way round', () => {
  expect(shortWay(0.1, Math.PI * 2 - 0.1)).toBeCloseTo(-0.2);
  expect(shortWay(-3, 3)).toBeCloseTo(6 - Math.PI * 2);
});
