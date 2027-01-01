import type { Cohort } from './cohort-chart.types';

export interface Cell {
  row: number;
  column: number;
}

export const columnsOf = (cohorts: readonly Cohort[]) =>
  Math.max(0, ...cohorts.map(({ values }) => values.length));

/** Large groups count more than small ones. */
export function averageAt(cohorts: readonly Cohort[], column: number): number {
  let people = 0;
  let stayed = 0;
  for (const { size, values } of cohorts) {
    const value = values[column];
    if (value === undefined) continue;
    people += size;
    stayed += (size * value) / 100;
  }
  return people > 0 ? (stayed / people) * 100 : 0;
}

/** From 0 for the lowest value to `levels - 1` for the highest. */
export function levelOf(value: number, low: number, high: number, levels: number): number {
  if (high <= low) return levels - 1;
  const part = (value - low) / (high - low);
  return Math.min(levels - 1, Math.max(0, Math.floor(part * levels)));
}

/** A line through the middle of each column, in a box of 100 by 100. */
export function lineOf(values: readonly number[], columns: number, low: number, high: number) {
  const range = high - low || 1;
  return values
    .map((value, column) => {
      const x = ((column + 0.5) / columns) * 100;
      const y = 94 - ((value - low) / range) * 88;
      return `${column === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join('');
}

/** The next cell for an arrow key. It never leaves the cells that have a value. */
export function moveCell(key: string, { row, column }: Cell, cohorts: readonly Cohort[]) {
  const lengthOf = (at: number) => cohorts[at]?.values.length ?? 0;
  const inRow = (at: number, wanted: number) => ({
    row: at,
    column: Math.min(lengthOf(at) - 1, Math.max(0, wanted)),
  });
  if (key === 'ArrowRight') return inRow(row, column + 1);
  if (key === 'ArrowLeft') return inRow(row, column - 1);
  if (key === 'ArrowDown') return inRow(Math.min(cohorts.length - 1, row + 1), column);
  if (key === 'ArrowUp') return inRow(Math.max(0, row - 1), column);
  if (key === 'Home') return inRow(row, 0);
  return key === 'End' ? inRow(row, lengthOf(row) - 1) : undefined;
}
