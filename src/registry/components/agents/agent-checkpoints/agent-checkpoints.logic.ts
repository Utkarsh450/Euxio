import type { Checkpoint } from './agent-checkpoints.types';

/** What going there means for the work, in one sentence. */
export function meaning(checkpoints: readonly Checkpoint[], from: string, to: string): string {
  const [now, next] = [from, to].map((id) => checkpoints.findIndex((one) => one.id === id));
  const steps = (next ?? 0) - (now ?? 0);
  const count = Math.abs(steps);
  const what = `${count} step${count === 1 ? '' : 's'}`;
  return steps < 0 ? `Undoes ${what}. You can come back.` : `Brings back ${what}.`;
}
