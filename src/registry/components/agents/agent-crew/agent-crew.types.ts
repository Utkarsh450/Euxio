import type { ComponentPropsWithoutRef } from 'react';
import type { AgentIdentity } from '@/registry/core/agent-status';

export interface CrewMember extends AgentIdentity {
  /** What it does right now, such as "Writes the retries". */
  doing: string;
  status: 'working' | 'waiting' | 'done';
  /** Its own steps, and how many are behind it. */
  steps: number;
  done: number;
  /** What the lead asked it to do. Shows when people choose the row. */
  order?: string;
}

export interface AgentCrewProps extends Omit<ComponentPropsWithoutRef<'section'>, 'children'> {
  lead: AgentIdentity;
  /** What they work on together. */
  task: string;
  members: readonly CrewMember[];
  seconds: number;
  /** Such as `$0.38`. Left out, nothing is said about it. */
  cost?: string;
  /** Who was at work at each moment, the oldest first. */
  history: readonly (readonly string[])[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}
