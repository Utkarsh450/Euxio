import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { AgentStatus } from '@/registry/core/agent-status';

export type ToolCallStatus = Extract<AgentStatus, 'queued' | 'running' | 'done' | 'failed'>;

export interface AgentToolCallProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  /** The tool, for example "search_web". */
  name: string;
  status: ToolCallStatus;
  /** What it does here, in a few words. */
  summary?: string | undefined;
  /** A small icon for the tool. */
  icon?: ReactNode;
  /** What the tool was given. An object is shown as a list of names and values. */
  input?: unknown;
  /** What came back. Text is shown as it is, everything else as JSON. */
  output?: unknown;
  /** Why it failed. It is always in sight, also when the call is closed. */
  error?: string | undefined;
  /** Seconds it took so far. You count, it only shows them. */
  duration?: number | undefined;
  /** Which try this is. Shown from the second one on. */
  attempt?: number | undefined;
  /** Adds a Retry button to a failed call. */
  onRetry?: (() => void) | undefined;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
}

export interface ToolCall extends Pick<
  AgentToolCallProps,
  | 'name'
  | 'status'
  | 'summary'
  | 'icon'
  | 'input'
  | 'output'
  | 'error'
  | 'duration'
  | 'attempt'
  | 'onRetry'
> {
  id: string;
}

export interface AgentToolCallsProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  /** In the order in which they run. */
  calls: readonly ToolCall[];
  /** Leave it out, and it is open while the agent works and folds into one line when all is done. */
  open?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
}
