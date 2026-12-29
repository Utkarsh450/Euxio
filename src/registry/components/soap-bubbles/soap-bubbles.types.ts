import type { ComponentPropsWithoutRef } from 'react';

export interface SoapBubblesProps extends ComponentPropsWithoutRef<'div'> {
  /** The colors that swim on the film. Any color CSS knows except variables. */
  colors?: readonly string[];
  /** How many float around by themselves. */
  count?: number;
  /** The size of the bubbles. 1 is normal. */
  size?: number;
  /** How fast they rise. 1 is calm. */
  speed?: number;
  onPop?: () => void;
}
