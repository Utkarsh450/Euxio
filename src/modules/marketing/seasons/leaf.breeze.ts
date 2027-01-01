import type { Leaf } from './leaf.fall';

/** Seconds from one gust to the next, on average. */
const PERIOD = 10;
/** Seconds in which a gust crosses the whole sky, and how long it lasts in one place. */
const CROSSING = 1.6;
const LENGTH = 1.8;

/** A number from 0 to 1 that looks random, and is always the same for the same gust. */
function chance(gust: number): number {
  const value = Math.sin(gust * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
}

/** How hard a gust blows, from 0 to 1. It comes from the left, so the leaves there move first. */
export function breezeAt(x: number, time: number): number {
  const gust = Math.floor(time / PERIOD);
  const start = 2 + chance(gust) * 4;
  const since = (time - gust * PERIOD - start - x * CROSSING) / LENGTH;
  if (since <= 0 || since >= 1) return 0;
  return Math.sin(since * Math.PI) ** 2 * (0.65 + chance(gust + 0.5) * 0.35);
}

/** The gust takes a leaf along, lifts it and spins it. The close ones more. */
export function breathe(leaf: Leaf, time: number, seconds: number) {
  const force = breezeAt(leaf.x, time) * (0.45 + leaf.depth * 0.55) * seconds;
  leaf.vx += force * 340;
  leaf.vy -= force * 85;
  leaf.whirl += force * 3.4 * Math.sign(leaf.spin);
}
