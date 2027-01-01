import type { AgentStatus } from '@/registry/core/agent-status';
import type { PlanStatus, PlanStep } from './agent-plan.types';

export interface Removed {
  step: PlanStep;
  index: number;
}

/** Puts a step back where it was, or as close to it as the plan still allows. */
export function putBack(steps: readonly PlanStep[], { step, index }: Removed): readonly PlanStep[] {
  if (steps.some(({ id }) => id === step.id)) return steps;
  return [...steps.slice(0, index), step, ...steps.slice(index)];
}

/** New text for a step. Empty text changes nothing. */
export function rename(steps: readonly PlanStep[], id: string, text: string): readonly PlanStep[] {
  const label = text.trim();
  const now = steps.find((step) => step.id === id);
  if (!now || !label || label === now.label) return steps;
  return steps.map((step) => (step.id === id ? { ...step, label } : step));
}

/** A new step at the end, with an id that nobody else has. */
export function add(steps: readonly PlanStep[], text: string): readonly PlanStep[] {
  const label = text.trim();
  if (!label) return steps;
  const taken = new Set(steps.map(({ id }) => id));
  let number = steps.length + 1;
  while (taken.has(`new-${number}`)) number += 1;
  return [...steps, { id: `new-${number}`, label }];
}

export const countText = (count: number) => `${count} ${count === 1 ? 'step' : 'steps'}`;

/** Where the plan as a whole is. */
export function progressOf(status: PlanStatus, steps: readonly PlanStep[]) {
  const done = steps.filter((step) => step.status === 'done').length;
  const is = (wanted: AgentStatus) => steps.some((step) => step.status === wanted);
  const over = status === 'approved' && steps.length > 0 && done === steps.length;
  let overall: AgentStatus = status;
  if (over) overall = 'done';
  else if (status === 'approved' && is('failed')) overall = 'failed';
  else if (status === 'approved' && (done > 0 || is('running'))) overall = 'running';
  return { done, over, overall };
}

/** For screen readers: the decision, a failure and the end, not every step on the way. */
export function announce(
  title: string,
  status: PlanStatus,
  steps: readonly PlanStep[],
  pending: boolean,
  error: string | undefined,
): string {
  if (status === 'rejected') return `Rejected: ${title}`;
  if (status === 'waiting') {
    if (pending) return 'Sending your answer';
    return error ? `Did not work: ${error}` : `Needs your approval: ${title}`;
  }
  const failed = steps.find((step) => step.status === 'failed');
  if (failed) return `Failed: ${failed.label}`;
  return progressOf(status, steps).over ? `Done: ${title}` : `Approved: ${title}`;
}
