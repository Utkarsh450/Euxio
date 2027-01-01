import type { WidgetBaseProps } from '@/registry/core/widget';

export interface SalesHour {
  id: string;
  /** Stands below the bar, for example "11". */
  label: string;
  value: number;
}

export interface SalesBarsProps extends WidgetBaseProps {
  label: string;
  goal: number;
  hours: readonly SalesHour[];
  /** The hour that is still running. */
  nowId?: string;
}
