import type { ReactNode } from 'react';
import type { WidgetAccent, WidgetBaseProps } from '@/registry/core/widget';

export interface HabitWidgetProps extends WidgetBaseProps {
  name: string;
  icon: ReactNode;
  /** How many times are done, and how many it should be. */
  done: number;
  goal: number;
  /** What one time is, for example "min". */
  unit: string;
  onDoneChange: (done: number) => void;
  /** How much one press adds. */
  step?: number;
  accent?: WidgetAccent;
}
