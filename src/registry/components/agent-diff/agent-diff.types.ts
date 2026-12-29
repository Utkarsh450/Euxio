import type { ComponentPropsWithRef } from 'react';
import type { AgentStatus } from '@/registry/core/agent-status';

export type DiffStatus = Extract<AgentStatus, 'waiting' | 'approved' | 'rejected'>;
export type DiffChange = 'added' | 'edited' | 'removed' | 'renamed';

export interface AgentDiffProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  /** In the order in which people should read them. */
  files: readonly DiffFile[];
  /** Runs with one file, or with all files that have no answer yet. "waiting" takes an answer back. */
  onDecide: (ids: string[], status: DiffStatus) => void;
  /** Which files are open. Leave it out, and the next file without an answer opens by itself. */
  openIds?: readonly string[] | undefined;
  /** Open at the start. From then on only people open and close files. */
  defaultOpenIds?: readonly string[] | undefined;
  onOpenIdsChange?: ((ids: string[]) => void) | undefined;
}

export interface DiffFile {
  id: string;
  /** With its folders, for example "src/pages/pricing.tsx". */
  path: string;
  /** Where a renamed file was before. */
  oldPath?: string | undefined;
  change: DiffChange;
  /** A unified diff, as `git diff` prints it. */
  patch: string;
  status: DiffStatus;
  /** Your request for this file is on its way. */
  pending?: boolean | undefined;
  /** Why your request did not work. */
  error?: string | undefined;
}
