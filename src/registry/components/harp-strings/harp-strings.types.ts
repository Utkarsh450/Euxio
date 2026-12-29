import type { ComponentPropsWithoutRef } from 'react';

export interface HarpStringsProps extends ComponentPropsWithoutRef<'div'> {
  /** How many strings hang from side to side. */
  strings?: number;
  /** Colors from left to right, for strings that move. Resting ones have the color of your text. */
  colors?: readonly [string, string, ...string[]];
  /** How far a string bends before it slips away, in pixels. */
  pull?: number;
  /** A breeze moves the strings now and then while the pointer is away. */
  idle?: boolean;
  /** Called with the place of the string, from 0. */
  onPluck?: ((string: number) => void) | undefined;
}
