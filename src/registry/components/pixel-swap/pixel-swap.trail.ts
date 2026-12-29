/** Seconds until a pixel of the trail is gone. */
const LIFE = 0.55;

/** The pixels the pointer passed over, and how much of each is left. */
export function createTrail() {
  const left = new Map<number, number>();
  let last: { column: number; row: number } | null = null;
  return {
    left,
    /** Marks every tile from the last place to this one, so a fast hand leaves no gaps. */
    mark(column: number, row: number, columns: number, rows: number) {
      const from = last ?? { column, row };
      const steps = Math.max(1, Math.abs(column - from.column), Math.abs(row - from.row));
      for (let step = 1; step <= steps; step += 1) {
        const x = Math.round(from.column + ((column - from.column) * step) / steps);
        const y = Math.round(from.row + ((row - from.row) * step) / steps);
        if (x >= 0 && y >= 0 && x < columns && y < rows) left.set(y * columns + x, 1);
      }
      last = { column, row };
    },
    lift: () => {
      last = null;
    },
    clear() {
      left.clear();
      last = null;
    },
    /** Returns whether there is anything left. */
    fade(seconds: number): boolean {
      for (const [tile, part] of left) {
        const next = part - seconds / LIFE;
        if (next > 0) left.set(tile, next);
        else left.delete(tile);
      }
      return left.size > 0;
    },
  };
}
