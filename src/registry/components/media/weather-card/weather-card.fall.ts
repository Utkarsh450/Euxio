import type { Sky } from './weather-card.types';

/** How much falls from each sky, from 0 to 1. */
export const fallOf: Readonly<Record<Sky, { rain: number; snow: number }>> = {
  sun: { rain: 0, snow: 0 },
  cloud: { rain: 0, snow: 0 },
  rain: { rain: 0.6, snow: 0 },
  storm: { rain: 1, snow: 0 },
  snow: { rain: 0, snow: 1 },
};

export interface Drop {
  /** Both go from 0 to 1 over the card. */
  x: number;
  y: number;
  /** Near drops are bigger and faster. From 0.4 to 1. */
  near: number;
  phase: number;
}

export function makeDrops(count: number, random: () => number = Math.random): Drop[] {
  return Array.from({ length: count }, () => ({
    x: random(),
    y: random(),
    near: 0.4 + random() * 0.6,
    phase: random() * Math.PI * 2,
  }));
}

/** Moves a drop. At the bottom it starts again at the top. `speed` is card heights per second. */
export function fall(drop: Drop, seconds: number, speed: number): Drop {
  return { ...drop, y: (drop.y + seconds * speed * drop.near) % 1 };
}

/** Eases one number towards another, equally fast on every screen. */
export function approach(now: number, goal: number, seconds: number, rate = 2.4): number {
  const next = goal + (now - goal) * Math.exp(-rate * seconds);
  return Math.abs(next - goal) < 0.002 ? goal : next;
}
