import type { ComponentPropsWithRef } from 'react';

export interface CatchPoint {
  id: string;
  x: number;
  y: number;
  /** What it belongs to, for each view: `{ city: 'Lisbon', plan: 'Pro' }`. */
  groups: Readonly<Record<string, string>>;
}
/** A way to sort what was caught. */
export interface CatchView {
  key: string;
  name: string;
}

export interface CatchChartProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  title: string;
  /** What one dot is, and many: `['order', 'orders']`. */
  noun?: readonly [one: string, many: string];
  /** Up to about a thousand. Keep the list stable between renders. */
  points: readonly CatchPoint[];
  views: readonly CatchView[];
  xLabel: string;
  yLabel: string;
  formatX?: (value: number) => string;
  formatY?: (value: number) => string;
  /** Runs when dots are caught, and with an empty list when they go back. */
  onCatch?: (points: readonly CatchPoint[]) => void;
}
