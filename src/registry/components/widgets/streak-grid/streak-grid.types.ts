import type { WidgetBaseProps } from '@/registry/core/widget';

export interface StreakGridProps extends WidgetBaseProps {
  label: string;
  /** How much was done each day, oldest first. The last one is today. */
  days: readonly number[];
  /** What is counted, for example "commits". */
  unit: string;
}
