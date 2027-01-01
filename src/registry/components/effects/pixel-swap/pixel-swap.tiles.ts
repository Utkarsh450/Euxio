export interface Tiles {
  columns: number;
  rows: number;
  /** When each tile takes its turn, from 0 to just under 1. */
  turns: Float32Array;
}

/** A fixed number from 0 to 1 for each tile, so the edge of the wave looks rough. */
const rough = (column: number, row: number) =>
  ((column * 37 + row * 91 + column * row * 13) % 53) / 53;

/** Square tiles, taking turns from `from` outward. `from` is a part of the width and height. */
export function layTiles(columns: number, shape: number, from: { x: number; y: number }): Tiles {
  const rows = Math.max(1, Math.ceil(columns / Math.max(0.01, shape)));
  const turns = new Float32Array(columns * rows);
  let furthest = 0;
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const away = Math.hypot(column + 0.5 - from.x * columns, row + 0.5 - from.y * rows);
      const turn = away + rough(column, row) * columns * 0.3;
      turns[row * columns + column] = turn;
      furthest = Math.max(furthest, turn);
    }
  }
  for (const [at, turn] of turns.entries()) turns[at] = (turn / furthest) * 0.98;
  return { columns, rows, turns };
}

/** Halfway every tile is there, and that is when the content changes. */
export const isCovered = (turn: number, progress: number) =>
  progress <= 0.5 ? progress * 2 > turn : (progress - 0.5) * 2 <= turn;
