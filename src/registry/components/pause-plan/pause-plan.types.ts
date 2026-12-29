import type { ComponentPropsWithRef } from 'react';
import type { IsoDay } from '@/registry/core/dates';

export interface PausePlanProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  plan: string;
  /** A second line, for example the card it is paid with. */
  note?: string;
  /** What one month costs. */
  price: number;
  /** For example "EUR". */
  currency?: string;
  /** The day of the next payment without a pause, like "2027-01-14". */
  nextCharge: IsoDay;
  /** How many months are skipped. 0 while the plan runs. */
  paused: number;
  onPausedChange: (months: number) => void;
  /** Saves it. Throw an error to show its message and change nothing. */
  onSave?: (months: number, options: { signal: AbortSignal }) => void | Promise<void>;
  /** The lengths people can choose from, in months. */
  choices?: readonly number[];
}
