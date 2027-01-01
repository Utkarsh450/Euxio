import type { WidgetBaseProps } from '@/registry/core/widget';

export interface TrendWidgetProps extends WidgetBaseProps {
  label: string;
  /** For example "In the past 7 days". */
  period: string;
  /** In percent, oldest first. The last one is now. */
  history: readonly number[];
}
