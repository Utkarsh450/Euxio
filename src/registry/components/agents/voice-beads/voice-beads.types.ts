import type { ComponentPropsWithRef } from 'react';

export type BeadsState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'done';

export interface VoiceBeadsProps extends ComponentPropsWithRef<'div'> {
  /** What the assistant is doing. */
  state: BeadsState;
  /** How loud it is right now, from 0 to 1. Asked on every frame while it listens or speaks. */
  level?: () => number;
  /** Two to six, any in CSS except variables. They run into each other from left to right. */
  colors?: readonly string[];
  /** How deep they lie, in pixels. */
  depth?: number;
  /** How round the corners are, in pixels. */
  round?: number;
  /** What screen readers hear for each state. */
  words?: Readonly<Record<BeadsState, string>>;
}
