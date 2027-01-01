import { expect, it } from 'vitest';
import { HANDLE, newStone, stoneAt, teethOf, tow, type Rake } from './zen-garden.motion';

it('pulls the rake behind the hand, in small steps', () => {
  const rake: Rake = { x: 0, y: 0, angle: 0 };
  expect(tow(rake, { x: HANDLE - 1, y: 0 })).toEqual([]);
  const way = tow(rake, { x: 200, y: 0 });
  expect(way.at(-1)?.x).toBeCloseTo(200 - HANDLE);
  let before = rake;
  for (const place of way) {
    expect(place.x - before.x).toBeLessThanOrEqual(3);
    before = place;
  }
});

it('turns the shorter way', () => {
  const way = tow({ x: 0, y: 0, angle: 3 }, { x: -200, y: 40 });
  for (const { angle } of way) expect(angle).toBeGreaterThan(2.8);
});

it('holds the teeth across the direction, evenly', () => {
  const teeth = teethOf({ x: 50, y: 50, angle: 0 }, 5, 10);
  expect(teeth.map(({ y }) => y)).toEqual([30, 40, 50, 60, 70]);
  for (const { x } of teeth) expect(x).toBeCloseTo(50);
});

it('finds the stone on top', () => {
  const low = newStone({ x: 10, y: 10 }, 20, () => 0.5);
  const top = newStone({ x: 20, y: 10 }, 20, () => 0.5);
  expect(stoneAt([low, top], { x: 15, y: 10 })).toBe(top);
  expect(stoneAt([low, top], { x: 100, y: 10 })).toBeUndefined();
});
