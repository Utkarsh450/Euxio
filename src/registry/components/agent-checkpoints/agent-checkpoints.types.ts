import type { ComponentPropsWithoutRef } from 'react';

export interface Checkpoint {
  id: string;
  /** What was done just before it was saved. */
  label: string;
  /** Such as `10:42`. */
  time: string;
  added?: number;
  removed?: number;
}

export interface AgentCheckpointsProps extends Omit<
  ComponentPropsWithoutRef<'section'>,
  'children'
> {
  title?: string;
  /** The oldest first. */
  checkpoints: readonly Checkpoint[];
  /** Where the work stands now. */
  currentId: string;
  /** Throw or reject to say what went wrong. */
  onRestore: (id: string, options: { signal: AbortSignal }) => void | Promise<void>;
}
