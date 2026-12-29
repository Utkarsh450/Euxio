import type { ComponentPropsWithRef } from 'react';

export interface ProgressStep {
  id: string;
  label: string;
  /** Nobody can go back to this step, for example after paying. */
  locked?: boolean;
  /** What is wrong here. Marks the step until it is solved. */
  problem?: string;
}

export interface ProgressTrackerProps extends Omit<
  ComponentPropsWithRef<'nav'>,
  'children' | 'onSelect'
> {
  steps: readonly ProgressStep[];
  /** Index of the open step. The number of steps means everything is done. */
  current: number;
  /** The furthest step so far, so people can go back and return. Defaults to `current`. */
  reached?: number;
  /** Makes visited steps clickable. */
  onStepSelect?: (index: number) => void;
  label?: string;
}
