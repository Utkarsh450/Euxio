import type { WidgetBaseProps } from '@/registry/core/widget';

export interface BatteryWidgetProps extends WidgetBaseProps {
  /** From 0 to 100. */
  level: number;
  charging?: boolean;
  /** For example "1 h 05 min left". */
  note: string;
}
