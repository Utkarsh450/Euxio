import { averageAt, columnsOf, type Cell } from './cohort-chart.math';
import type { Cohort } from './cohort-chart.types';

const whole = (value: number) => Math.round(value).toLocaleString('en-US');

function against(difference: number): string {
  const points = Math.round(Math.abs(difference));
  if (points === 0) return 'like the average';
  return `${points} ${points === 1 ? 'point' : 'points'} ${difference > 0 ? 'above' : 'below'} average`;
}

/** The numbers of one cell, or of everyone, as a sentence. */
export function describeCell(cohorts: readonly Cohort[], cell: Cell | null, unit: string) {
  const column = cell?.column ?? columnsOf(cohorts) - 1;
  const after = `after ${column + 1} ${unit}${column === 0 ? '' : 's'}`;
  const average = averageAt(cohorts, column);
  const cohort = cell && cohorts[cell.row];
  const value = cohort?.values[column];
  if (!cohort || value === undefined) {
    return { headline: `${whole(average)}% stay ${after}`, detail: 'Average of everyone' };
  }
  return {
    headline: `${whole(value)}% of ${cohort.label} stayed`,
    detail: `${whole((cohort.size * value) / 100)} of ${whole(cohort.size)} ${after}, ${against(value - average)}`,
  };
}
