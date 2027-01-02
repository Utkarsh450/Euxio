import { expect, it } from 'vitest';
import { cellsOf, rollCell, startWave, wayFrom } from './picture-wall.cells';

const live = (cells: ReturnType<typeof cellsOf>, seconds: number) => {
  let moves = false;
  for (let i = 0; i < seconds * 60; i += 1)
    moves = cells.map((cell) => rollCell(cell, 1 / 60)).includes(true);
  return moves;
};

it('rolls away from where it was pressed', () => {
  expect(wayFrom({ column: 5, row: 2 }, 1, 2.5)).toBe(0);
  expect(wayFrom({ column: 0, row: 2 }, 4, 2.5)).toBe(1);
  expect(wayFrom({ column: 2, row: 0 }, 2.5, 4)).toBe(2);
  expect(wayFrom({ column: 2, row: 6 }, 2.5, 1)).toBe(3);
});

it('reaches the near ones first, and all of them in the end', () => {
  const cells = cellsOf(12, 6, 0);
  startWave(cells, 1, 0, 3);
  live(cells, 0.15);
  expect(cells.find(({ column, row }) => column === 0 && row === 3)?.isRolling).toBe(true);
  expect(cells.find(({ column }) => column === 11)?.isRolling).toBe(false);
  expect(live(cells, 4)).toBe(false);
  expect(cells.every(({ picture, part }) => picture === 1 && part === 0)).toBe(true);
});

it('lets several waves run after each other', () => {
  const cells = cellsOf(6, 4, 0);
  startWave(cells, 1, 0, 0);
  live(cells, 0.1);
  startWave(cells, 2, 6, 4);
  startWave(cells, 3, 3, 2);
  live(cells, 6);
  expect(cells.every(({ picture, rolls }) => picture === 3 && rolls.length === 0)).toBe(true);
});
