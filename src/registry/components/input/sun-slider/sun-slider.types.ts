import type { ComponentPropsWithRef } from 'react';

export interface SunSliderProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'onChange'
> {
  label: string;
  /** Minutes since midnight. */
  value: number;
  onValueChange: (value: number) => void;
  /** Minutes since midnight, for the place and the day you mean. */
  sunrise?: number;
  sunset?: number;
  /** Minutes between two values. */
  step?: number;
  /** Writes a time, for example "4:20 PM". */
  format?: (minutes: number) => string;
}
