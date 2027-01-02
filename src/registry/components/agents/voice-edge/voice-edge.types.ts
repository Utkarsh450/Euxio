import type { ComponentPropsWithRef } from 'react';

export type EdgeState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'done';

export interface VoiceEdgeProps extends ComponentPropsWithRef<'div'> {
  /** What the assistant is doing. */
  state: EdgeState;
  /** How loud it is right now, from 0 to 1. Asked on every frame while it listens or speaks. */
  level?: () => number;
  /** Two to five, any in CSS except variables. They run into each other along the edge. */
  colors?: readonly string[];
  /** How round the corners are, in pixels. */
  round?: number;
  /** What screen readers hear for each state. */
  words?: Readonly<Record<EdgeState, string>>;
}
