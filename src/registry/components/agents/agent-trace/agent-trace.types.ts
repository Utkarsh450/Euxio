import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { AgentStatus } from '@/registry/core/agent-status';

export type AgentStepStatus = Extract<AgentStatus, 'running' | 'done' | 'failed'>;

export interface AgentStep {
  id: string;
  /** What it does, for example "Reading 4 files". Change it when the step is done. */
  label: string;
  status: AgentStepStatus;
  icon: ReactNode;
  /** The color of the icon. Any CSS color. */
  color?: string;
  /** A short note at the end, for example "2.1 s". */
  note?: string;
  /** Shown when someone opens the step. A failed step opens by itself. */
  detail?: ReactNode;
}

export interface AgentTraceProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  /** Names the list for screen readers. */
  label: string;
  /** The steps so far. Add one, or change its status, as the work goes on. */
  steps: readonly AgentStep[];
}
