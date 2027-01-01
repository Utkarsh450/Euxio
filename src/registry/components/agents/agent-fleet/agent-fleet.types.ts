import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { AgentIdentity, AgentStatus } from '@/registry/core/agent-status';

export interface AgentFleetProps extends Omit<
  ComponentPropsWithRef<'section'>,
  'children' | 'onSelect'
> {
  /** The name of the group, for example "Launch team". */
  label: string;
  /** In any order. Those that need a person come first, then failed, running and queued ones. */
  agents: readonly FleetAgent[];
  /** The `id` of the agent that is open somewhere else on the page. */
  selected?: string | undefined;
  /** Makes every row a button. */
  onSelect?: ((id: string) => void) | undefined;
  /** For agents that are not finished. Without it there is no Stop button. */
  onStop?: ((id: string) => void) | undefined;
  /** For agents that failed or were stopped. */
  onRetry?: ((id: string) => void) | undefined;
  /** Shown when there are no agents. */
  empty?: ReactNode;
}

export type FleetStatus = Extract<
  AgentStatus,
  'queued' | 'running' | 'waiting' | 'done' | 'failed' | 'stopped'
>;

export interface FleetAgent extends AgentIdentity {
  status: FleetStatus;
  /** What it does now, or why it failed, in a few words. */
  step?: string | undefined;
  /** From 0 to 1. Shown while it runs. */
  progress?: number | undefined;
  /** How long it has worked so far, in seconds. */
  runtime?: number | undefined;
  /** What it needs from a person. Shown while it waits. */
  need?: string | undefined;
}
