/** One roll that is still to come: to which picture, which way, and in how many seconds. */
interface Roll {
  picture: number;
  /** 0 to the right, 1 to the left, 2 up, 3 down. */
  way: number;
  waits: number;
}
export interface Cell {
  column: number;
  row: number;
  picture: number;
  next: number;
  way: number;
  /** From 0 to 1 while it rolls. */
  part: number;
  speed: number;
  isRolling: boolean;
  rolls: Roll[];
}

/** Cells for each second that the wave travels. */
const WAVE = 21;
const STIFF = 62;
const CALM = 11.5;

export const cellsOf = (columns: number, rows: number, picture: number): Cell[] =>
  Array.from({ length: columns * rows }, (_, i) => ({
    column: i % columns,
    row: Math.floor(i / columns),
    picture,
    next: picture,
    way: 0,
    part: 0,
    speed: 0,
    isRolling: false,
    rolls: [],
  }));

/** Away from where it was pressed, as if it had been pushed there. */
export function wayFrom(cell: Pick<Cell, 'column' | 'row'>, x: number, y: number): number {
  const [right, down] = [cell.column + 0.5 - x, cell.row + 0.5 - y];
  if (Math.abs(right) >= Math.abs(down)) return right >= 0 ? 0 : 1;
  return down >= 0 ? 3 : 2;
}

/** Sends a wave through all cells. A wave that is still on its way is not disturbed by it. */
export function startWave(cells: readonly Cell[], picture: number, x: number, y: number) {
  for (const cell of cells) {
    const far = Math.hypot(cell.column + 0.5 - x, cell.row + 0.5 - y);
    cell.rolls.push({
      picture,
      way: wayFrom(cell, x, y),
      waits: far / WAVE + Math.random() * 0.045,
    });
  }
}

/** Moves one cube on. Returns whether it has more to do. */
export function rollCell(cell: Cell, seconds: number): boolean {
  for (const roll of cell.rolls) roll.waits -= seconds;
  if (!cell.isRolling) {
    const [roll] = cell.rolls;
    if (!roll) return false;
    if (roll.waits > 0) return true;
    cell.rolls.shift();
    Object.assign(cell, {
      next: roll.picture,
      way: roll.way,
      part: 0,
      speed: 1.2,
      isRolling: true,
    });
  }
  // Heavy at first, then it falls onto its side and rocks a little. Others wait: then it hurries.
  const hurry = cell.rolls.length > 0 ? 1.7 : 1;
  const steps = Math.max(1, Math.ceil(seconds * 120));
  for (let i = 0; i < steps; i += 1) {
    const step = (seconds / steps) * hurry;
    cell.speed += ((1 - cell.part) * STIFF - cell.speed * CALM) * step;
    cell.part += cell.speed * step;
  }
  const isThere = Math.abs(1 - cell.part) < 0.002 && Math.abs(cell.speed) < 0.02;
  if (isThere || (cell.rolls.length > 0 && cell.part > 0.97)) {
    Object.assign(cell, { picture: cell.next, part: 0, speed: 0, isRolling: false });
  }
  return true;
}
