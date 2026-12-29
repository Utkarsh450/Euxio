export type PixelActivity =
  | 'queued'
  | 'thinking'
  | 'searching'
  | 'writing'
  | 'waiting'
  | 'done'
  | 'failed';

/** Pixels along one side. */
export const SIDE = 5;

const picture = (...rows: readonly string[]) => rows.join('');
const check = picture('....#', '...#.', '#.#..', '.#...', '.....');
const cross = picture('#...#', '.#.#.', '..#..', '.#.#.', '#...#');
const mark = picture('..#..', '..#..', '..#..', '.....', '..#..');
const dot = picture('.....', '.....', '..#..', '.....', '.....');

/** The way around the edge, one pixel after the other. */
const around: readonly number[] = [0, 1, 2, 3, 4, 9, 14, 19, 24, 23, 22, 21, 20, 15, 10, 5];
/** How many pixels each written line has. */
const lines = [5, 4, 5, 3, 4] as const;
const written = lines.reduce((sum, length) => sum + length, 0);

const isDrawn = (rows: string, index: number) => (rows[index] === '#' ? 1 : 0);

/** How bright a pixel is at one step, from 0 to 1. Every activity draws on the same pixels, so one can turn into another. */
export function lightAt(activity: PixelActivity, index: number, step: number): number {
  const [x, y] = [index % SIDE, Math.floor(index / SIDE)];
  switch (activity) {
    case 'thinking': {
      // A short snake runs around, and the middle beats with it.
      const at = around.indexOf(index);
      if (at < 0) return x === 2 && y === 2 ? (step % 8 < 4 ? 1 : 0.35) : 0;
      const behind = (((step - at) % around.length) + around.length) % around.length;
      return behind < 6 ? 1 - behind / 6 : 0;
    }
    case 'searching': {
      // A beam goes from side to side and leaves a trail.
      const round = step % 10;
      const right = round < 5;
      const beam = right ? round : 9 - round;
      const behind = right ? beam - x : x - beam;
      return behind >= 0 && behind < 3 ? 1 - behind / 3 : 0;
    }
    case 'writing': {
      // Line by line, then a moment to read it.
      const place = lines.slice(0, y).reduce((sum, length) => sum + length, 0) + x;
      return x < (lines[y] ?? 0) && place <= step % (written + 5) ? 1 : 0;
    }
    case 'waiting':
      return isDrawn(mark, index) * (step % 12 < 8 ? 1 : 0.35);
    case 'done':
      return isDrawn(check, index);
    case 'failed':
      return isDrawn(cross, index);
    default:
      return isDrawn(dot, index) * 0.7;
  }
}

export const moves = (activity: PixelActivity) =>
  activity === 'thinking' ||
  activity === 'searching' ||
  activity === 'writing' ||
  activity === 'waiting';
