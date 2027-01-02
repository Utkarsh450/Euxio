import type { YearMonth } from './pixel-year.types';

export const island: readonly YearMonth[] = [
  { name: 'January', short: 'JAN', note: 'The ferry comes on Tuesdays. Maybe.', degrees: -4 },
  { name: 'February', short: 'FEB', note: 'Ice in the bay, soup on the stove.', degrees: -2 },
  { name: 'March', short: 'MAR', note: 'It rains sideways. The sheep do not mind.', degrees: 4 },
  { name: 'April', short: 'APR', note: 'Everything smells of cherry.', degrees: 10 },
  { name: 'May', short: 'MAY', note: 'The café puts its chairs out.', degrees: 15 },
  { name: 'June', short: 'JUN', note: 'Light until eleven. Sails everywhere.', degrees: 20 },
  { name: 'July', short: 'JUL', note: 'Fireworks on Saturday. Bring a blanket.', degrees: 24 },
  { name: 'August', short: 'AUG', note: 'Count the falling stars from the pier.', degrees: 25 },
  { name: 'September', short: 'SEP', note: 'Warm sea, empty beach, balloons.', degrees: 19 },
  { name: 'October', short: 'OCT', note: 'The whole hill is on fire, in a good way.', degrees: 12 },
  { name: 'November', short: 'NOV', note: 'Fog. The lighthouse earns its money.', degrees: 5 },
  {
    name: 'December',
    short: 'DEC',
    note: 'Green light in the sky, lights in the trees.',
    degrees: -1,
  },
];

/** Dark, middle, light, almost white, and the color of everything that shines. */
export type Palette = readonly [string, string, string, string, string];
export const palettes: readonly Palette[] = [
  ['#131a38', '#3d5a90', '#a5c0de', '#f6fafc', '#ffd070'],
  ['#1c1740', '#5a4f98', '#b9addb', '#f9f3fb', '#ff9fb2'],
  ['#10282f', '#3a7473', '#a9cdb2', '#f5f5da', '#ffe08a'],
  ['#3a1436', '#a84e80', '#f2abbb', '#fff3ec', '#ffffff'],
  ['#0d3026', '#2c8a52', '#a3d873', '#fafacc', '#ff7f9c'],
  ['#0a2c4a', '#1a84b8', '#7bd6d3', '#fffbd8', '#ffffff'],
  ['#2b0d42', '#b8383f', '#f79a45', '#fff2ba', '#fff7d0'],
  ['#1a0f3f', '#6a2f80', '#ee6c55', '#ffdf98', '#fff6cf'],
  ['#2a1a2c', '#8f4c36', '#dfa55c', '#fdf0c8', '#ff6b3d'],
  ['#2b0f18', '#a6371c', '#ea8a38', '#fde6b0', '#ffc228'],
  ['#171b25', '#4c5868', '#a2aaab', '#eeebe2', '#ffdc8c'],
  ['#090e2e', '#2c3a88', '#8890da', '#f0f4ff', '#6dffc0'],
];

/** How near a month is, from 0 to 1, also over the turn of the year. */
export function nearTo(now: number, month: number, wide = 1): number {
  const off = Math.abs(((now - month + 18) % 12) - 6);
  return Math.max(0, 1 - off / wide);
}
/** Goes smoothly through twelve values, and from the last to the first. */
export function through(values: readonly number[], now: number): number {
  const month = Math.floor(now);
  const part = now - month;
  const [a = 0, b = 0] = [values[((month % 12) + 12) % 12], values[(((month + 1) % 12) + 12) % 12]];
  return a + (b - a) * part * part * (3 - 2 * part);
}

/** What the year does to the island. All from 0 to 1. */
export const course = {
  snow: [1, 0.9, 0.25, 0, 0, 0, 0, 0, 0, 0, 0.06, 0.75],
  leaves: [0, 0, 0.16, 0.9, 1, 1, 1, 1, 0.95, 0.72, 0.16, 0],
  bloom: [0, 0, 0.2, 1, 0.3, 0, 0, 0, 0, 0, 0, 0],
  rust: [0, 0, 0, 0, 0, 0, 0, 0.05, 0.4, 1, 0.9, 0.4],
  night: [0.45, 0.4, 0.3, 0.05, 0, 0, 0.72, 0.86, 0.1, 0.22, 0.52, 0.95],
  sun: [0.2, 0.3, 0.42, 0.56, 0.72, 0.84, 0.78, 0.7, 0.52, 0.38, 0.26, 0.72],
  cloud: [0.6, 0.5, 0.95, 0.35, 0.3, 0.15, 0.1, 0.05, 0.3, 0.5, 1, 0.2],
  wind: [0.5, 0.35, 1, 0.4, 0.3, 0.4, 0.15, 0.1, 0.3, 0.7, 0.9, 0.3],
} as const;
