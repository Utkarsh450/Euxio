import type { ComponentPropsWithRef } from 'react';

export type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'done';

export interface AgentOrbProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  state: OrbState;
  /** How loud it is right now, from 0 to 1. Asked on every frame while it listens or speaks. */
  level?: () => number;
  /** What screen readers hear for each state. */
  words?: Readonly<Record<OrbState, string>>;
  /** Two colors, any in CSS except variables: of the near side, and of the far side. */
  colors?: readonly [near: string, far: string];
  /** How many grains. A small orb needs fewer. */
  count?: number;
}
