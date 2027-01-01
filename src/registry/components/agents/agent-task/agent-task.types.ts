import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { AgentIdentity, AgentStatus } from '@/registry/core/agent-status';

export type SubtaskStatus = Extract<AgentStatus, 'queued' | 'running' | 'done' | 'failed'>;
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Subtask {
  id: string;
  label: string;
  status: SubtaskStatus;
  /** The `id` of the agent that works on it. */
  agent?: string;
  /** How far a running subtask is, from 0 to 1. */
  progress?: number;
  /** What happens right now, in a few words. Several lines take turns. */
  activity?: readonly string[];
  /** Why it had to be tried again, for example "Tone check". The line branches off after it. */
  retry?: string;
  /** How often it was tried again. */
  retries?: number;
  /** Why it failed. */
  error?: string;
}

export interface TaskAction {
  id: string;
  label: string;
  /** Red, for things that take something away. */
  danger?: boolean;
  onSelect: () => void;
}

export interface AgentTaskProps extends Omit<
  ComponentPropsWithRef<'section'>,
  'title' | 'children' | 'color'
> {
  title: string;
  subtasks: readonly Subtask[];
  agents: readonly AgentIdentity[];
  priority?: TaskPriority;
  /** How long it has taken so far, in seconds. */
  runtime?: number;
  icon?: ReactNode;
  /** The color of the icon and the line. Any CSS color. */
  color?: string;
  /** What the menu offers. Without it there is no menu. */
  actions?: readonly TaskAction[];
  /** Shows a button on a failed subtask. */
  onRetry?: (id: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}
