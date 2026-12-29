import type { ComponentPropsWithoutRef } from 'react';

export interface FireworksProps extends ComponentPropsWithoutRef<'div'> {
  /** Each rocket takes one or two of them. Any color CSS knows except variables. */
  colors?: readonly string[];
  /** Seconds between two rockets that start by themselves. 0 waits for a click. */
  every?: number;
  /** The size of a burst. 1 is normal. */
  size?: number;
}
