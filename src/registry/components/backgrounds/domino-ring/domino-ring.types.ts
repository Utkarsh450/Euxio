import type { ComponentPropsWithoutRef } from 'react';

export interface DominoRingProps extends ComponentPropsWithoutRef<'div'> {
  /** They blend into each other along the ring. Any color CSS knows except variables. */
  colors?: readonly string[];
  count?: number;
  /** How many bends the ring has. 0 is a plain oval. */
  waves?: number;
  /** How fast they fall. */
  speed?: number;
}
