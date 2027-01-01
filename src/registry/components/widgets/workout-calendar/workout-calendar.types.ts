import type { WidgetBaseProps } from '@/registry/core/widget';

export interface WorkoutCalendarProps extends WidgetBaseProps {
  title: string;
  year: number;
  /** From 1 to 12. */
  month: number;
  /** The days with a workout. */
  done: readonly number[];
  onDoneChange: (done: number[]) => void;
  /** Leave out when today is in another month. */
  today?: number;
}
