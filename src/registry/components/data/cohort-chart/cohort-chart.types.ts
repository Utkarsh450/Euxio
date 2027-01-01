import type { ComponentPropsWithRef } from 'react';

export interface Cohort {
  id: string;
  /** For example the month they joined. */
  label: string;
  /** How many people started. */
  size: number;
  /** Percent of them still here after 1, 2, 3 … months. */
  values: readonly number[];
}

export interface CohortChartProps extends Omit<ComponentPropsWithRef<'figure'>, 'children'> {
  label: string;
  cohorts: readonly Cohort[];
  /** One step to the right. */
  unit?: 'day' | 'week' | 'month';
}
