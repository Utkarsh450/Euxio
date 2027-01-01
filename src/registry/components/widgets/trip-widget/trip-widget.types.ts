import type { ReactNode } from 'react';
import type { WidgetBaseProps } from '@/registry/core/widget';

export interface TripFact {
  label: string;
  value: string;
}

export interface TripWidgetProps extends WidgetBaseProps {
  label: string;
  /** Stands before the distance, for example an arrow for the next turn. */
  icon?: ReactNode;
  /** In meters. */
  distance: number;
  /** The whole way, in meters. */
  total: number;
  facts: readonly TripFact[];
}
