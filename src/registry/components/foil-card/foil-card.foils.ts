import type { Foil, FoilPattern } from './foil-card.types';

/** Bands of color that lie across the card. The last is the first again, so they repeat without an edge. */
export const foils: Record<Foil, string> = {
  rainbow: '#ff5fc4, #a57bff, #4f9bff, #27d8d8, #7df0b0, #ffc27a, #ff5fc4',
  gold: '#8a5a12, #ffe9a8, #c98a1b, #fff6d6, #b87514, #ffdf8a, #8a5a12',
  silver: '#6d7480, #ffffff, #9aa3b2, #e9edf5, #7d8594, #f8fafc, #6d7480',
  aurora: '#00c2a8, #3d7bff, #a14bff, #ff4fa3, #6a5cff, #00b7ff, #00c2a8',
};

const svg = (size: number, shapes: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' fill='none' stroke='#fff'>${shapes}</svg>`)}")`;

/** Fine lines like on a banknote, drawn once. White is foil, the rest stays card. */
const waves = Array.from(
  { length: 8 },
  (_, i) =>
    `<path d='M-8 ${i * 8 + 4}q8 -7 16 0t16 0t16 0t16 0t16 0' stroke-width='1.2' opacity='${i % 2 ? 0.55 : 1}'/>`,
).join('');
const grid =
  "<path d='M0 12L12 0L24 12L12 24Z' stroke-width='1.2'/><circle cx='12' cy='12' r='2.6' fill='#fff' stroke='none'/><circle cx='0' cy='0' r='1.6' fill='#fff' stroke='none'/><circle cx='24' cy='0' r='1.6' fill='#fff' stroke='none'/><circle cx='0' cy='24' r='1.6' fill='#fff' stroke='none'/><circle cx='24' cy='24' r='1.6' fill='#fff' stroke='none'/>";

export const patterns: Record<FoilPattern, string> = {
  waves: svg(64, waves),
  grid: svg(24, grid),
  rays: 'repeating-conic-gradient(from 0deg at 82% 118%, #fff 0deg 0.45deg, transparent 0.45deg 2.4deg)',
};

/** How the card leans for a place on it, both from 0 to 1. */
export const leanAt = (x: number, y: number, max: number) => ({
  rotateX: (0.5 - y) * 2 * max,
  rotateY: (x - 0.5) * 2 * max,
});
