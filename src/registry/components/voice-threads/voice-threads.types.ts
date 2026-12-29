import type { ComponentPropsWithRef } from 'react';

export type VoiceState = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface VoiceThreadsProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  state: VoiceState;
  /** How loud it is right now, from 0 to 1. Asked on every frame while it listens or speaks. */
  level?: () => number;
  /** What screen readers hear for each state. */
  words?: Readonly<Record<VoiceState, string>>;
  /** Any CSS colors except variables, from one side to the other. Left out, it has the color of the text. */
  colors?: readonly string[];
  threads?: number;
}
