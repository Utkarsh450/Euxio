import { expect, it } from 'vitest';
import { bentoLayout, rowsFor } from './bento-grid.layout';

const cellsOf = (count: number, columns: number, open: number) =>
  bentoLayout(count, columns, open).flatMap(({ x, y, width, height }) =>
    Array.from({ length: width * height }, (_, at) => [
      x + (at % width),
      y + Math.floor(at / width),
    ]),
  );

it('never puts two tiles in one place, and never leaves the grid', () => {
  for (const columns of [2, 3]) {
    for (let count = 1; count <= 9; count += 1) {
      for (let open = 0; open < count; open += 1) {
        const cells = cellsOf(count, columns, open);
        expect(new Set(cells.map(String)).size).toBe(cells.length);
        for (const [x = -1, y = -1] of cells) {
          expect(x).toBeLessThan(columns);
          expect(y).toBeLessThan(rowsFor(count, columns));
        }
      }
    }
  }
});

it('fills three columns with six tiles, whichever is large', () => {
  for (let open = 0; open < 6; open += 1) expect(cellsOf(6, 3, open)).toHaveLength(9);
});

it('makes the last tile wider when there is room beside it', () => {
  expect(bentoLayout(6, 2, 0).at(-1)).toEqual({ x: 0, y: 4, width: 2, height: 1 });
});
