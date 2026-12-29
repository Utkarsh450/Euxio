import type { ProgressStep } from './progress-tracker.types';

export type StepState = 'done' | 'current' | 'visited' | 'upcoming';

export function stepState(index: number, current: number, reached: number): StepState {
  if (index === current) return 'current';
  if (index < current) return 'done';
  return index <= reached ? 'visited' : 'upcoming';
}

export const canOpen = (step: ProgressStep, state: StepState): boolean =>
  !step.locked && (state === 'done' || state === 'visited');

/** How much of the line is filled, from 0 to 1. It runs from the first mark to the last. */
export const lineFill = (current: number, count: number): number =>
  count < 2 ? 0 : Math.min(1, Math.max(0, current / (count - 1)));

/** Said by screen readers after the name of the step. */
export function stepNote({ problem }: ProgressStep, state: StepState): string {
  if (problem) return problem;
  return { done: 'Done', current: '', visited: 'Visited', upcoming: 'Not started' }[state];
}
