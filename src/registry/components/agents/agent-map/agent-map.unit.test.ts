import { expect, it } from 'vitest';
import { pathBeside, pathBetween, talksOf, trafficOf } from './agent-map.lines';

const from = { x: 0, y: 0, width: 100, height: 40 };

it('goes straight when nothing is in the way, and turns square otherwise', () => {
  expect(pathBetween(from, { ...from, x: 200 })).toBe('M100.0 20.0L200.0 20.0');
  const path = pathBetween(from, { ...from, x: 200, y: 100 });
  expect(path.match(/Q/g)).toHaveLength(2);
  expect(path.endsWith('L200.0 120.0')).toBe(true);
});

it('runs beside the cards on a narrow board, and never through one', () => {
  const card = { ...from, x: 40 };
  const path = pathBeside(card, { ...card, y: 300 }, 12);
  const places = [...path.matchAll(/([\d.]+) [\d.]+/g)].map(([, x]) => Number(x));
  expect(Math.max(...places)).toBeLessThanOrEqual(40);
  expect(Math.min(...places)).toBeCloseTo(28);
});

it('shows more and faster pixels on a busy line, and none on a quiet one', () => {
  expect(trafficOf(0).pixels).toBe(0);
  expect(trafficOf(1).pixels).toBe(1);
  expect(trafficOf(20).pixels).toBeGreaterThan(trafficOf(3).pixels);
  expect(trafficOf(20).seconds).toBeLessThan(trafficOf(3).seconds);
  expect(trafficOf(500)).toEqual({ pixels: 4, seconds: 1.3 });
});

it('lists whom a node talks to, the busiest first', () => {
  const links = [
    { from: 'a', to: 'b', rate: 2 },
    { from: 'b', to: 'c', rate: 9 },
    { from: 'a', to: 'c', rate: 5 },
  ];
  expect(talksOf('b', links).map(({ other, calls }) => [other, calls])).toEqual([
    ['c', true],
    ['a', false],
  ]);
});
