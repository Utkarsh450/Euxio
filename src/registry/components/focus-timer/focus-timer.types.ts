import type { WidgetBaseProps } from '@/registry/core/widget';

export interface FocusTimerProps extends WidgetBaseProps {
  /** For example "Focus". */
  label: string;
  minutes: number;
  /** Runs when the time is up, and when people skip the rest. */
  onDone?: (reason: 'finished' | 'skipped') => void;
}
