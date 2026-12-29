import type { WidgetBaseProps } from '@/registry/core/widget';

export interface AgendaEvent {
  id: string;
  title: string;
  /** Minutes after midnight. */
  from: number;
  to: number;
}

export interface AgendaWidgetProps extends WidgetBaseProps {
  /** For example "Friday". */
  weekday: string;
  day: number;
  /** In order. Two or three fit. */
  events: readonly AgendaEvent[];
  /** Minutes after midnight, for the line. */
  now: number;
}
