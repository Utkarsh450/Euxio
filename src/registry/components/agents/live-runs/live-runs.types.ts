import type { ComponentPropsWithRef } from 'react';
import type { AgentIdentity } from '@/registry/core/agent-status';
import type { PixelActivity } from '@/registry/core/pixel-mark';

export interface LiveRun {
  id: string;
  title: string;
  agent: AgentIdentity;
  /** What it does, or how it ended. */
  note: string;
  activity: PixelActivity;
  /** How long it has worked. */
  seconds: number;
  /** How much happened in each of the last moments, from 0 to 1, the newest at the end. */
  pulse: readonly number[];
  /** Started by the person who looks at this. */
  isMine?: boolean;
}

export interface LiveRunsProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  title?: string;
  runs: readonly LiveRun[];
  onOpen: (id: string) => void;
}
