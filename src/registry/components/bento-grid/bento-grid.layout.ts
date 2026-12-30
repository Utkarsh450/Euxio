/** A place in the grid, counted in cells. */
export interface Cell {
  x: number;
  y: number;
  width: number;
  height: number;
}

const LARGE = 2;

export const rowsFor = (count: number, columns: number) =>
  Math.ceil((count + LARGE * LARGE - 1) / columns);

/**
 * The open tile takes two by two cells, as close as possible to where it was. The others keep their
 * order around it, and the last one gets wider when there is room left beside it.
 */
export function bentoLayout(count: number, columns: number, open: number): Cell[] {
  const rows = rowsFor(count, columns);
  const large: Cell = {
    x: Math.min(open % columns, columns - LARGE),
    y: Math.min(Math.floor(open / columns), rows - LARGE),
    width: LARGE,
    height: LARGE,
  };
  const isTaken = (x: number, y: number) =>
    x >= large.x && x < large.x + LARGE && y >= large.y && y < large.y + LARGE;
  const free = Array.from({ length: rows * columns }, (_, at) => ({
    x: at % columns,
    y: Math.floor(at / columns),
  })).filter(({ x, y }) => !isTaken(x, y));

  let next = 0;
  const cells = Array.from({ length: count }, (_, index) => {
    if (index === open) return large;
    const spot = free[next] ?? { x: 0, y: rows };
    next += 1;
    return { ...spot, width: 1, height: 1 };
  });
  const last = cells.findLast((cell) => cell !== large);
  if (last) last.width += free.slice(next).filter(({ y }) => y === last.y).length;
  return cells;
}

/** The place as parts of the whole grid, for the styles. */
export const placeStyle = (cell: Cell, columns: number, rows: number, size: 'narrow' | 'wide') => ({
  [`--${size}-x`]: cell.x / columns,
  [`--${size}-y`]: cell.y / rows,
  [`--${size}-w`]: cell.width / columns,
  [`--${size}-h`]: cell.height / rows,
});
