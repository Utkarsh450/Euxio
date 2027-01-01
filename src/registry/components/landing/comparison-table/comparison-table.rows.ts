import type { ComparisonColumn, ComparisonRow } from './comparison-table.types';

/** The rows in which at least one column is not like the others. */
export const differing = (
  rows: readonly ComparisonRow[],
  columns: readonly ComparisonColumn[],
): ComparisonRow[] =>
  rows.filter(({ values }) => new Set(columns.map(({ id }) => values[id] ?? false)).size > 1);
