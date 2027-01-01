import type { ComponentPropsWithoutRef } from 'react';

export interface Thought {
  id: string;
  text: string;
}

export interface AgentThinkingProps extends Omit<ComponentPropsWithoutRef<'section'>, 'children'> {
  /** The oldest first. Add one at the end, or let the last one grow. */
  thoughts: readonly Thought[];
  running: boolean;
  /** How long it has been thinking. */
  seconds: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}
