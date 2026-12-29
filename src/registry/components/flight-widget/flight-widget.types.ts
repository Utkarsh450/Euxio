import type { WidgetBaseProps } from '@/registry/core/widget';

export interface FlightStop {
  code: string;
  city: string;
  time: string;
}

export interface FlightWidgetProps extends WidgetBaseProps {
  from: FlightStop;
  to: FlightStop;
  /** How much of the way is done, from 0 to 1. */
  progress: number;
  /** How long the whole flight takes. */
  minutes: number;
}
