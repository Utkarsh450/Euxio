import type { ComponentPropsWithoutRef } from 'react';

export interface ComparisonColumn {
  id: string;
  name: string;
  /** A short line below the name, such as the price. */
  note?: string;
}

export interface ComparisonRow {
  id: string;
  label: string;
  /** For each column: yes, no, or a few words. */
  values: Readonly<Record<string, boolean | string>>;
}

export interface ComparisonTableProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** The first one is yours, and stands out. */
  columns: readonly ComparisonColumn[];
  rows: readonly ComparisonRow[];
  /** Says what the table is about, for screen readers. */
  caption: string;
  /** Leaves out the rows in which all are the same. */
  onlyDifferences?: boolean;
}
