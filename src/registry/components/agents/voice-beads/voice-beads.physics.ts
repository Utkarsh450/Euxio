export const RADIUS = 3.3;
export interface Bead {
  x: number;
  y: number;
  /** In pixels for each second. */
  right: number;
  down: number;
}
export interface Box {
  width: number;
  height: number;
  /** Of its lower corners. */
  round: number;
  hasFloor: boolean;
}
export interface Push {
  right: number;
  down: number;
}
const FALLS = 1150;
export const gravity: Push = { right: 0, down: FALLS };
/** Tipped from side to side, as somebody does who thinks with a glass in the hand. */
export const tipped = (time: number): Push => ({
  right: Math.sin(time * 3.1) * FALLS * 1.05,
  down: FALLS * 0.8,
});

/** How many fill the box to that depth. */
export const beadsFor = (width: number, depth: number) =>
  Math.round(Math.min(460, (width * depth * 0.84) / (Math.PI * RADIUS ** 2)));

/** Keeps one inside. The floor curves up at both ends. */
export function keepIn(bead: Bead, { width, height, round, hasFloor }: Box) {
  const floor = height - RADIUS - 1;
  if (bead.x < RADIUS) {
    bead.x = RADIUS;
    bead.right = Math.abs(bead.right) * 0.35;
  } else if (bead.x > width - RADIUS) {
    bead.x = width - RADIUS;
    bead.right = -Math.abs(bead.right) * 0.35;
  }
  if (!hasFloor) return;
  if (bead.y > floor) {
    bead.y = floor;
    bead.down = -Math.abs(bead.down) * 0.28;
    bead.right *= 0.94;
  }
  const side = bead.x < round ? round : bead.x > width - round ? width - round : null;
  if (side === null || bead.y < height - round) return;
  const [x, y] = [bead.x - side, bead.y - (height - round)];
  const far = Math.hypot(x, y);
  const most = round - RADIUS - 1;
  if (far <= most || far === 0) return;
  const [outX, outY] = [x / far, y / far];
  bead.x = side + outX * most;
  bead.y = height - round + outY * most;
  const into = bead.right * outX + bead.down * outY;
  if (into > 0) {
    bead.right -= outX * into * 1.25;
    bead.down -= outY * into * 1.25;
  }
}

/** Moves all of them on, and keeps them from lying inside each other. */
export function roll(beads: readonly Bead[], seconds: number, pull: Push, box: Box) {
  const cell = RADIUS * 2;
  const columns = Math.max(1, Math.ceil(box.width / cell));
  const steps = Math.max(1, Math.ceil(seconds * 130));
  const step = seconds / steps;
  for (let turn = 0; turn < steps; turn += 1) {
    const grid = new Map<number, number[]>();
    for (const [i, bead] of beads.entries()) {
      bead.right = (bead.right + pull.right * step) * (1 - step * 0.9);
      bead.down = (bead.down + pull.down * step) * (1 - step * 0.35);
      bead.x += bead.right * step;
      bead.y += bead.down * step;
      keepIn(bead, box);
      const key = Math.floor(bead.y / cell) * columns + Math.floor(bead.x / cell);
      const there = grid.get(key);
      if (there) there.push(i);
      else grid.set(key, [i]);
    }
    for (const [i, bead] of beads.entries()) {
      const [column, row] = [Math.floor(bead.x / cell), Math.floor(bead.y / cell)];
      for (let down = -1; down <= 1; down += 1)
        for (let right = -1; right <= 1; right += 1)
          for (const other of grid.get((row + down) * columns + column + right) ?? []) {
            if (other <= i) continue;
            const two = beads[other];
            if (two) part(bead, two);
          }
    }
  }
}
function part(one: Bead, two: Bead) {
  const [x, y] = [two.x - one.x, two.y - one.y];
  const far = Math.hypot(x, y);
  if (far >= RADIUS * 2 || far < 0.0001) return;
  const [toX, toY] = [x / far, y / far];
  const half = (RADIUS * 2 - far) * 0.46;
  one.x -= toX * half;
  one.y -= toY * half;
  two.x += toX * half;
  two.y += toY * half;
  const meets = (one.right - two.right) * toX + (one.down - two.down) * toY;
  if (meets <= 0) return;
  const hit = meets * 0.58;
  one.right -= toX * hit;
  one.down -= toY * hit;
  two.right += toX * hit;
  two.down += toY * hit;
}
