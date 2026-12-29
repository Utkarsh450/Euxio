import { expect, it } from 'vitest';
import { growBlades, partedBy, ROWS, swingBlade, windAt } from './meadow.motion';

it('covers the whole width in every row, from the back to the front', () => {
  const blades = growBlades(600, 200, Math.random);
  for (let row = 0; row < ROWS; row += 1) {
    const places = blades.filter(({ depth }) => depth === row / (ROWS - 1)).map(({ x }) => x);
    expect(Math.min(...places)).toBeLessThan(5);
    expect(Math.max(...places)).toBeGreaterThan(595);
  }
  const depths = blades.map(({ depth }) => depth);
  expect(depths).toEqual(depths.toSorted((one, two) => one - two));
});

it('leans away from the hand on both sides, and only when it is touched', () => {
  const [blade] = growBlades(600, 200, () => 0.5);
  if (!blade) throw new Error('no grass');
  const at = (x: number, y: number) => partedBy({ ...blade, x: 300 }, 400, { x, y }, 70);
  expect(at(330, 350)).toBeLessThan(-0.4);
  expect(at(270, 350)).toBeGreaterThan(0.4);
  expect(at(330, 50)).toBeCloseTo(0);
  expect(at(900, 350)).toBeCloseTo(0);
});

it('swings and comes to rest', () => {
  const [blade] = growBlades(600, 200, () => 0.5);
  if (!blade) throw new Error('no grass');
  let seconds = 0;
  let furthest = 0;
  while (swingBlade(blade, 0.5, 1 / 60) && seconds < 10) {
    furthest = Math.max(furthest, blade.bend);
    seconds += 1 / 60;
  }
  expect(seconds).toBeLessThan(3);
  expect(furthest).toBeGreaterThan(0.55);
  expect(Math.abs(windAt(120, 5, 0.3))).toBeLessThan(0.4);
});
