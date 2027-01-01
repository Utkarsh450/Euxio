import type { ComponentPropsWithRef } from 'react';

export interface SankeyTarget {
  id: string;
  label: string;
}

export interface SankeySource extends SankeyTarget {
  /** Any CSS color. Its flows wear it too. */
  color: string;
}

export interface SankeyFlow {
  from: string;
  to: string;
  value: number;
}

export interface SankeyChartProps extends Omit<ComponentPropsWithRef<'figure'>, 'children'> {
  label: string;
  sources: readonly SankeySource[];
  targets: readonly SankeyTarget[];
  flows: readonly SankeyFlow[];
  /** Turns a number into text, for example "12h". */
  format?: (value: number) => string;
}
