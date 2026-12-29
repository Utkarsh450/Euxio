import type { WidgetBaseProps } from '@/registry/core/widget';

export interface CompassWidgetProps extends WidgetBaseProps {
  /** Where the top of the phone points, in degrees. North is 0, east is 90. */
  heading: number;
}
