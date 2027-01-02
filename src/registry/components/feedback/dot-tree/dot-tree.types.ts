import type { ComponentPropsWithRef } from 'react';

export type TreeSeason = 'spring' | 'summer' | 'autumn' | 'winter';

export interface DotTreeProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** How far it has grown, from 0 to 1. */
  value: number;
  /** What it counts, for people who cannot see it. */
  label: string;
  season?: TreeSeason;
  /** From one dot to the next, in pixels. */
  dotSize?: number;
  /** Another number grows another tree. */
  seed?: number;
}
