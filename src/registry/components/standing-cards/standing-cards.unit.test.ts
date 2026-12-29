import { expect, it } from 'vitest';
import { limitOf, makeRow, pushCard, raiseRow, stepRow } from './standing-cards.physics';

const run = (row: ReturnType<typeof makeRow>, most = 1200) => {
  let frames = 0;
  while (stepRow(row, 0.4, 1 / 60) && frames < most) frames += 1;
  return frames;
};

it('tips every card behind the first, and none before it', () => {
  const row = makeRow(8);
  pushCard(row, 2, 60);
  expect(run(row)).toBeLessThan(400);
  expect(row.slice(0, 2).map(({ at }) => at)).toEqual([0, 0]);
  const lying = row.slice(2).map(({ at }) => at);
  expect(Math.min(...lying)).toBeGreaterThan(70);
  // Each lies on the one behind it, so none goes through another.
  expect(lying).toEqual(lying.toSorted((a, b) => a - b));
});

it('stands up again', () => {
  const row = makeRow(5);
  pushCard(row, 0, 60);
  run(row);
  raiseRow(row);
  run(row);
  expect(row.every(({ at, state }) => at === 0 && state === 'up')).toBe(true);
});

it('leans on a card that stands, and lies on one that lies', () => {
  expect(limitOf(0, 1, 0.5)).toBeCloseTo(29.6, 1);
  expect(limitOf(undefined, 0, 0.5)).toBe(87.5);
  expect(limitOf(87.5, 1, 0.5)).toBeLessThan(87.5);
});

it('does nothing without a push', () => {
  const row = makeRow(3);
  pushCard(row, 0, 0);
  pushCard(row, 9, 50);
  expect(stepRow(row, 0.5, 1 / 60)).toBe(false);
});
