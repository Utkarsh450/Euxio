import type { WidgetBaseProps } from '@/registry/core/widget';

export interface ClockWidgetProps extends WidgetBaseProps {
  /** For example "Europe/Oslo". The time of the computer when left out. */
  timeZone?: string;
  /** Shows a city below the middle. */
  city?: string;
}
