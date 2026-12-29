import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface AreaChartSeries {
  id: string;
  label: string;
  /** One number for each label. */
  values: readonly number[];
  /** Any CSS color. Leave out to use your theme's chart colors. */
  color?: string;
}

export interface AreaChartProps extends Omit<ComponentPropsWithRef<'figure'>, 'children'> {
  /** What the chart shows. */
  label: string;
  /** The names along the bottom, for example days. */
  labels: readonly string[];
  /** The curves. The first one is in front. */
  series: readonly AreaChartSeries[];
  /** Turns a number into text, for example a price. */
  format?: (value: number) => string;
  /** A control in the corner, for example to choose the period. */
  action?: ReactNode;
}
