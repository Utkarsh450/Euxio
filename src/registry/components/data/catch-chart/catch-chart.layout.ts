import type { CatchPoint } from './catch-chart.types';

export interface Spot {
  x: number;
  y: number;
}
/** Where the dots may be. */
export interface Area {
  left: number;
  top: number;
  width: number;
  height: number;
}
export interface Column {
  name: string;
  count: number;
  /** The middle of it, and how wide it is. */
  x: number;
  width: number;
}

/** A round step that gives about `count` lines. */
export function ticksOf(low: number, high: number, count: number): number[] {
  const raw = (high - low) / count;
  if (!(raw > 0)) return [low];
  const size = 10 ** Math.floor(Math.log10(raw));
  const step = size * ([1, 2, 5, 10].find((one) => one * size >= raw) ?? 10);
  const ticks: number[] = [];
  for (let now = Math.ceil(low / step) * step; now <= high + step * 1e-6; now += step)
    ticks.push(Number(now.toFixed(6)));
  return ticks;
}

/** From values to places, with a little air around the outer dots. */
export function scaleOf(values: readonly number[], from: number, to: number) {
  const low = values.reduce((least, value) => Math.min(least, value), Infinity);
  const high = values.reduce((most, value) => Math.max(most, value), -Infinity);
  const air = (high - low || 1) * 0.04;
  const [start, end] = values.length > 0 ? [low - air, high + air] : [0, 1];
  return {
    low: start,
    high: end,
    at: (value: number) => from + ((value - start) / (end - start)) * (to - from),
  };
}

/** Whether a spot is inside a loop, however it was drawn. */
export function isInside(loop: readonly Spot[], { x, y }: Spot): boolean {
  let inside = false;
  for (const [i, a] of loop.entries()) {
    const b = loop[(i + loop.length - 1) % loop.length] ?? a;
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

const MOST = 6;
/** How often each name is there, the largest first. What is left over becomes "Other". */
export function countsOf(points: readonly CatchPoint[], key: string): [string, number][] {
  const counts = new Map<string, number>();
  for (const { groups } of points) {
    const name = groups[key] ?? 'Other';
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const sorted = [...counts].toSorted((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  if (sorted.length <= MOST) return sorted;
  const rest = sorted.slice(MOST - 1).reduce((sum, [, count]) => sum + count, 0);
  return [...sorted.slice(0, MOST - 1), ['Other', rest]];
}

/** Stacks dots into one column for each name, as large as they fit. */
export function stack(points: readonly CatchPoint[], key: string, area: Area) {
  const counts = countsOf(points, key);
  const slot = area.width / Math.max(1, counts.length);
  const width = Math.min(slot * 0.74, 92);
  const most = counts[0]?.[1] ?? 1;
  let cell = 11;
  while (cell > 2 && Math.ceil(most / Math.max(1, Math.floor(width / cell))) * cell > area.height)
    cell -= 0.25;
  const across = Math.max(1, Math.floor(width / cell));
  const columns: Column[] = counts.map(([name, count], index) => ({
    name,
    count,
    x: area.left + slot * (index + 0.5),
    width: across * cell,
  }));
  const filled = columns.map(() => 0);
  const spots = new Map<string, Spot & { column: number; row: number }>();
  for (const { id, groups } of points) {
    const found = columns.findIndex(({ name }) => name === (groups[key] ?? 'Other'));
    const column = found < 0 ? columns.length - 1 : found;
    const place = filled[column] ?? 0;
    filled[column] = place + 1;
    const row = Math.floor(place / across);
    spots.set(id, {
      column,
      row,
      x: (columns[column]?.x ?? 0) - (across * cell) / 2 + ((place % across) + 0.5) * cell,
      y: area.top + area.height - (row + 0.5) * cell,
    });
  }
  return { columns, spots, cell };
}
