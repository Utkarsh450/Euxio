import type { WidgetBaseProps } from '@/registry/core/widget';

export interface WorldTimeProps extends WidgetBaseProps {
  city: string;
  /** For example "Europe/London". */
  timeZone: string;
}
