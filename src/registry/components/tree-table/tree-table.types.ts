import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface TreeRow {
  id: string;
  name: string;
  icon?: ReactNode;
  /** One value for each column after the first. */
  cells?: readonly ReactNode[];
  /** Rows inside this one. Use "later" to load them when the row opens. */
  children?: readonly TreeRow[] | 'later';
}

export interface TreeTableProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'children' | 'onLoad'
> {
  label: string;
  /** The first column holds the names. */
  columns: readonly [string, ...string[]];
  rows: readonly TreeRow[];
  /** Ids of the rows that are open at first. */
  defaultOpen?: readonly string[];
  /** Fetches the rows inside a "later" row. Throw an error to offer another try. */
  onLoad?: (row: TreeRow, options: { signal: AbortSignal }) => Promise<readonly TreeRow[]>;
}
