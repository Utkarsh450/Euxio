import type { ReactNode } from 'react';

/** Every state an agent, or a piece of its work, can be in. Each component uses the ones it needs. */
export type AgentStatus =
  | 'queued'
  | 'running'
  /** It cannot go on without a person. */
  | 'waiting'
  | 'done'
  | 'failed'
  | 'stopped'
  | 'approved'
  | 'rejected'
  | 'expired';

export interface AgentIdentity {
  id: string;
  name: string;
  /** Any CSS color. White has to be readable on it. */
  color: string;
  /** Shown in place of the first letter. */
  icon?: ReactNode;
}
