import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface TourStep {
  /** The `data-tour` name of the element this step is about. */
  target: string;
  title: string;
  text: ReactNode;
}

export interface FeatureTourProps extends ComponentPropsWithoutRef<'div'> {
  steps: readonly TourStep[];
  /** Index of the open step, or null when the tour is closed. */
  step: number | null;
  onStepChange: (step: number | null) => void;
  /** Runs only when someone reaches the end, not when they close the tour early. */
  onFinish?: () => void;
  finishLabel?: string;
  /** The part of the page the tour is about. Mark elements with `data-tour="name"`. */
  children: ReactNode;
}
