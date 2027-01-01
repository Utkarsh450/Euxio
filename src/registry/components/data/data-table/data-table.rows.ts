import type { DataTableColumn, DataTableRow } from './data-table.types';

export interface Sort {
  column: string;
  direction: 'ascending' | 'descending';
}

/** Up, then down, then back to the order the rows came in. */
export function nextSort(now: Sort | null, column: string): Sort | null {
  if (now?.column !== column) return { column, direction: 'ascending' };
  return now.direction === 'ascending' ? { column, direction: 'descending' } : null;
}

const compare = (a: string | number, b: string | number) =>
  typeof a === 'number' && typeof b === 'number'
    ? a - b
    : String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });

export function sortRows<Row extends DataTableRow>(
  rows: readonly Row[],
  columns: readonly DataTableColumn<Row>[],
  sort: Sort | null,
): readonly Row[] {
  const sortBy = columns.find(({ id }) => id === sort?.column)?.sortBy;
  if (!sort || !sortBy) return rows;
  const sign = sort.direction === 'ascending' ? 1 : -1;
  return rows.toSorted((a, b) => compare(sortBy(a), sortBy(b)) * sign);
}

export function findRows<Row>(rows: readonly Row[], nameOf: (row: Row) => string, query: string) {
  const wanted = query.trim().toLowerCase();
  return wanted ? rows.filter((row) => nameOf(row).toLowerCase().includes(wanted)) : rows;
}

/** Selects all the rows you see, or none of them. Rows the search hides stay as they are. */
export function toggleAll(selected: readonly string[], shown: readonly string[]): string[] {
  const others = selected.filter((id) => !shown.includes(id));
  return shown.every((id) => selected.includes(id)) ? others : [...others, ...shown];
}
