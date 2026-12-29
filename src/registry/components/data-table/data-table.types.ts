import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface DataTableRow {
  id: string;
}

export interface DataTableColumn<Row extends DataTableRow> {
  id: string;
  label: string;
  /** What the cell shows. */
  cell: (row: Row) => ReactNode;
  /** What to sort by. Leave out for a column that cannot be sorted. */
  sortBy?: (row: Row) => string | number;
  align?: 'start' | 'end';
}

export interface DataTableProps<Row extends DataTableRow> extends Omit<
  ComponentPropsWithRef<'section'>,
  'children'
> {
  label: string;
  columns: readonly DataTableColumn<Row>[];
  rows: readonly Row[];
  /** Names a row, for screen readers and for the search. */
  nameOf: (row: Row) => string;
  /** The ids of the selected rows. */
  selected: readonly string[];
  onSelectedChange: (selected: readonly string[]) => void;
  /** Buttons in the bar that appears once something is selected. */
  actions?: ReactNode;
  searchLabel?: string;
}
