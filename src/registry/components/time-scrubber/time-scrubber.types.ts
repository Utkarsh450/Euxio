import type { ComponentPropsWithRef } from 'react';

export type ClockFormat = '12h' | '24h';

export interface TimeScrubberProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Minutes after midnight. 570 is 9:30 in the morning. */
  value: number;
  /** Runs once the ruler knows where it will stop, not for every tick it passes. */
  onValueChange: (value: number) => void;
  label?: string;
  /** Minutes between times people can choose. */
  step?: number;
  min?: number;
  max?: number;
  format?: ClockFormat;
  disabled?: boolean;
}
