import type { AgentStep } from './agent-trace.types';

/** What people chose themselves always wins. Otherwise only failed steps are open. */
export const isOpen = (step: AgentStep, chosen: Readonly<Record<string, boolean>>) =>
  Boolean(step.detail) && (chosen[step.id] ?? step.status === 'failed');

/** One sentence for screen readers, instead of the whole list again. */
export function announce(steps: readonly AgentStep[]): string {
  const step = steps.at(-1);
  if (!step) return '';
  if (step.status === 'failed') return `Failed: ${step.label}`;
  return step.status === 'done' ? `Done: ${step.label}` : step.label;
}
