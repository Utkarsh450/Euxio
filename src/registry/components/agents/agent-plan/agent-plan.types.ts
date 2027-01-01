import type { ComponentPropsWithRef } from 'react';
import type { AgentStatus } from '@/registry/core/agent-status';

export type PlanStatus = Extract<AgentStatus, 'waiting' | 'approved' | 'rejected'>;
export type PlanStepStatus = Extract<AgentStatus, 'queued' | 'running' | 'done' | 'failed'>;

export interface AgentPlanProps extends Omit<
  ComponentPropsWithRef<'section'>,
  'title' | 'children'
> {
  /** What the plan is for, for example "Launch the pricing page". */
  title: string;
  /** In the order in which they run. */
  steps: readonly PlanStep[];
  /** The plan can be changed only while it waits. */
  status: PlanStatus;
  /** Runs after every move, new text, removal, addition and undo. */
  onStepsChange: (steps: readonly PlanStep[]) => void;
  onApprove: () => void;
  /** Without it there is no Reject button. */
  onReject?: (() => void) | undefined;
  /** Shows "Add step". */
  canAdd?: boolean | undefined;
  /** Your request is on its way. Nothing can be changed until it is back. */
  pending?: boolean | undefined;
  /** Why your request did not work. */
  error?: string | undefined;
}

export interface PlanStep {
  id: string;
  label: string;
  /** A second, quieter line. */
  detail?: string | undefined;
  /** How far it is, once the plan is approved. */
  status?: PlanStepStatus | undefined;
}
