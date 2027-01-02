/**
 * Paper, as a net of points that hold on to each other. Every part of the bill is its own net, and
 * two parts hang together by their stitches: one for each column. Tearing cuts them one by one.
 */
export const COLUMNS = 17;
/** Pixels between two rows, more or less. */
const ROW = 14;
const GRAVITY = 1500;
const STEP = 1 / 120;
const ROUNDS = 9;

export interface Net {
  id: string;
  rows: number;
  /** Where it begins on the paper, and how long it is. */
  from: number;
  long: number;
  now: Float32Array;
  before: Float32Array;
  /** 1 hangs on the next net above, 0 is cut. One for each column. */
  stitches: Float32Array;
  isFree: boolean;
  /** Seconds since it came off. */
  age: number;
}

export interface Hand {
  net: Net;
  point: number;
  x: number;
  y: number;
}

export function createNet(id: string, from: number, long: number, width: number): Net {
  const rows = Math.max(3, Math.round(long / ROW)) + 1;
  const now = new Float32Array(rows * COLUMNS * 3);
  for (let row = 0; row < rows; row += 1)
    for (let column = 0; column < COLUMNS; column += 1) {
      const at = (row * COLUMNS + column) * 3;
      now[at] = (column / (COLUMNS - 1) - 0.5) * width;
      now[at + 1] = from + (row / (rows - 1)) * long;
      // Nothing is ever quite flat.
      now[at + 2] = Math.sin(row * 1.7 + column * 0.6) * 0.4;
    }
  return {
    id,
    rows,
    from,
    long,
    now,
    before: now.slice(),
    stitches: new Float32Array(COLUMNS).fill(1),
    isFree: false,
    age: 0,
  };
}

/** Pulls two points to the distance they should have. */
function hold(a: Float32Array, i: number, b: Float32Array, j: number, rest: number, share: number) {
  const x = (b[j] ?? 0) - (a[i] ?? 0);
  const y = (b[j + 1] ?? 0) - (a[i + 1] ?? 0);
  const z = (b[j + 2] ?? 0) - (a[i + 2] ?? 0);
  const far = Math.hypot(x, y, z) || 1e-6;
  const move = ((far - rest) / far) * 0.5 * share;
  a[i] = (a[i] ?? 0) + x * move;
  a[i + 1] = (a[i + 1] ?? 0) + y * move;
  a[i + 2] = (a[i + 2] ?? 0) + z * move;
  b[j] = (b[j] ?? 0) - x * move;
  b[j + 1] = (b[j + 1] ?? 0) - y * move;
  b[j + 2] = (b[j + 2] ?? 0) - z * move;
}

export interface Paper {
  nets: Net[];
  width: number;
  /** How much of it is out of the slot, counted from its lower end. */
  out: number;
  long: number;
  time: number;
}

/** One small step in time for all of the paper. */
export function stepPaper(paper: Paper, hand: Hand | null) {
  const { nets, width, long, out } = paper;
  paper.time += STEP;
  const across = width / (COLUMNS - 1);
  const inside = long - out;
  for (const net of nets) {
    const { now, before, rows } = net;
    if (net.isFree) net.age += STEP;
    // Two parts that meet again grow together slowly, or the paper would crack like a whip.
    for (let column = 0; column < COLUMNS; column += 1) {
      const stitch = net.stitches[column] ?? 0;
      if (stitch > 0 && stitch < 1) net.stitches[column] = Math.min(1, stitch + STEP * 1.6);
    }
    const air = net.isFree ? 0.9935 : 0.99;
    for (let row = 0; row < rows; row += 1)
      for (let column = 0; column < COLUMNS; column += 1) {
        const at = (row * COLUMNS + column) * 3;
        const down = net.from + (row / (rows - 1)) * net.long;
        for (let axis = 0; axis < 3; axis += 1) {
          const value = now[at + axis] ?? 0;
          const speed = (value - (before[at + axis] ?? 0)) * (axis === 2 ? air - 0.012 : air);
          before[at + axis] = value;
          now[at + axis] = value + speed;
        }
        // Off the roll it stays curled, most at its lower end. A draft moves all of it.
        const low = Math.max(0, (down - inside) / Math.max(1, out));
        const draft = Math.sin(paper.time * 1.3 + down * 0.012 + column * 0.11) * 26;
        const flutter = net.isFree
          ? Math.sin(paper.time * 7 + row * 0.5) * 700 +
            Math.cos(paper.time * 4.1 + column * 0.35) * 420
          : 0;
        now[at + 1] = (now[at + 1] ?? 0) + GRAVITY * (net.isFree ? 0.62 : 1) * STEP * STEP;
        now[at + 2] = (now[at + 2] ?? 0) + (draft + low ** 3 * 150 + flutter) * STEP * STEP;
        now[at] =
          (now[at] ?? 0) +
          (Math.sin(paper.time * 0.9 + down * 0.006) * 14 + flutter * 0.16) * STEP * STEP;
      }
  }
  for (let round = 0; round < ROUNDS; round += 1) {
    for (const [index, net] of nets.entries()) {
      const { now, rows } = net;
      const along = net.long / (rows - 1);
      const slant = Math.hypot(across, along);
      for (let row = 0; row < rows; row += 1)
        for (let column = 0; column < COLUMNS; column += 1) {
          const at = (row * COLUMNS + column) * 3;
          const right = at + 3;
          const below = at + COLUMNS * 3;
          const isLast = column === COLUMNS - 1;
          if (!isLast) hold(now, at, now, right, across, 1);
          if (row < rows - 1) hold(now, at, now, below, along, 1);
          if (!isLast && row < rows - 1) {
            hold(now, at, now, below + 3, slant, 0.8);
            hold(now, right, now, below, slant, 0.8);
          }
          // Paper does not like to bend, and hardly at all across.
          if (column < COLUMNS - 2) hold(now, at, now, at + 6, across * 2, 0.5);
          if (column < COLUMNS - 5) hold(now, at, now, at + 15, across * 5, 0.4);
          if (row < rows - 2) hold(now, at, now, at + COLUMNS * 6, along * 1.992, 0.3);
        }
      const above = nets[index - 1];
      if (above && !net.isFree)
        for (let column = 0; column < COLUMNS; column += 1)
          if ((net.stitches[column] ?? 0) > 0)
            hold(
              above.now,
              ((above.rows - 1) * COLUMNS + column) * 3,
              now,
              column * 3,
              0,
              0.9 * (net.stitches[column] ?? 0),
            );
    }
    if (hand) {
      const { now } = hand.net;
      const at = hand.point * 3;
      // The fingers hold a small place, not a single point.
      const column = hand.point % COLUMNS;
      for (const [by, much] of [
        [0, 0.5],
        [column > 0 ? -3 : 3, 0.3],
        [column < COLUMNS - 1 ? 3 : -3, 0.3],
      ] as const) {
        const i = at + by;
        now[i] = (now[i] ?? 0) + (hand.x + (by / 3) * across - (now[i] ?? 0)) * much * 0.3;
        now[i + 1] = (now[i + 1] ?? 0) + (hand.y - (now[i + 1] ?? 0)) * much * 0.3;
        now[i + 2] = (now[i + 2] ?? 0) + (22 - (now[i + 2] ?? 0)) * much * 0.12;
      }
    }
    // What is still inside the machine is held there.
    for (const net of nets) {
      if (net.isFree) continue;
      for (let row = 0; row < net.rows; row += 1) {
        const down = net.from + (row / (net.rows - 1)) * net.long;
        if (down > inside + 1) break;
        for (let column = 0; column < COLUMNS; column += 1) {
          const at = (row * COLUMNS + column) * 3;
          net.now[at] = (column / (COLUMNS - 1) - 0.5) * width;
          net.now[at + 1] = down - inside;
          net.now[at + 2] = 0;
        }
      }
    }
  }
}

/** The next stitch that gives way, beginning at the side the hand pulls on. Returns its column. */
export function nextStitch(stitches: Float32Array, isFromLeft: boolean): number {
  for (let step = 0; step < stitches.length; step += 1) {
    const column = isFromLeft ? step : stitches.length - 1 - step;
    if ((stitches[column] ?? 0) > 0) return column;
  }
  return -1;
}
