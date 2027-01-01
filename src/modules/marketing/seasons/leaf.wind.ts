import type { Leaf } from './leaf.fall';

/** A move of the pointer in the last frame: its way, and its speed in pixels per second. */
export interface Gust {
  fromX: number;
  fromY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const REACH = 130;
const BURST = 280;
const FASTEST = 620;

/** How far a point is from the way the pointer took. A quick move must not jump over a leaf. */
export function distanceToGust(x: number, y: number, gust: Gust): number {
  const [alongX, alongY] = [gust.x - gust.fromX, gust.y - gust.fromY];
  const length = alongX * alongX + alongY * alongY;
  const part = length && ((x - gust.fromX) * alongX + (y - gust.fromY) * alongY) / length;
  const at = Math.min(1, Math.max(0, part));
  return Math.hypot(x - gust.fromX - alongX * at, y - gust.fromY - alongY * at);
}

/** Speeds a leaf up, but never so much that it is gone at once. */
function push(leaf: Leaf, vx: number, vy: number) {
  const [x, y] = [leaf.vx + vx, leaf.vy + vy];
  const slower = Math.min(1, FASTEST / Math.max(1, Math.hypot(x, y)));
  leaf.vx = x * slower;
  leaf.vy = y * slower;
  leaf.whirl += (vx - vy) * 0.012;
}

/** The wind behind the pointer takes the leaves near it along. */
export function blow(leaf: Leaf, at: { x: number; y: number }, gust: Gust) {
  const near = 1 - distanceToGust(at.x, at.y, gust) / REACH;
  if (near <= 0) return;
  const speed = Math.min(1, 900 / Math.max(1, Math.hypot(gust.vx, gust.vy)));
  const pull = near * near * 0.32 * speed;
  // It also lifts them a little.
  push(leaf, gust.vx * pull, gust.vy * pull - near * 14);
}

/** A click throws the leaves around it outwards. */
export function burst(leaf: Leaf, at: { x: number; y: number }, x: number, y: number) {
  const [awayX, awayY] = [at.x - x, at.y - y];
  const distance = Math.hypot(awayX, awayY);
  const near = 1 - distance / BURST;
  if (near <= 0) return;
  const force = (near * 520) / Math.max(1, distance);
  push(leaf, awayX * force, awayY * force - near * 120);
}
