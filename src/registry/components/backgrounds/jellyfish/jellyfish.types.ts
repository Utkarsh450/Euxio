import type { ComponentPropsWithoutRef } from 'react';

export interface JellyfishProps extends ComponentPropsWithoutRef<'div'> {
  /** The jellyfish take them in turn. Any color CSS knows except variables. */
  colors?: readonly string[];
  count?: number;
  /** 1 is normal. */
  size?: number;
  /** How fast they swim. 0 lets them hang in the water. */
  speed?: number;
}
