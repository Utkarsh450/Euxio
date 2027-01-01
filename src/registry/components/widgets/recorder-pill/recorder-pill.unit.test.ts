import { expect, it } from 'vitest';
import { cellOf, cells } from './recorder-pill.logic';

const lit = (level: number) =>
  Array.from({ length: cells }, (_, index) => cellOf(index, level)).filter(({ on }) => on);

it('lights up more cells the louder it is', () => {
  expect(lit(0)).toHaveLength(0);
  expect(lit(0.5)).toHaveLength(7);
  expect(lit(4)).toHaveLength(cells);
});

it('warns before it is too loud', () => {
  expect(lit(0.5).every(({ kind }) => kind === 'fine')).toBe(true);
  expect(lit(1).at(-1)?.kind).toBe('hot');
  expect(cellOf(10, 1).kind).toBe('loud');
});
