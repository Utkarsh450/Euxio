import type { ComponentPropsWithoutRef } from 'react';

export interface SilkRibbonsProps extends ComponentPropsWithoutRef<'div'> {
  /** One ribbon for each. Any color CSS knows except variables. */
  colors?: readonly string[];
  /** Pixels. */
  thickness?: number;
  /** How long they are. 1 is normal. */
  length?: number;
  /** How fast they fly when the pointer is away. 0 lets them rest. */
  speed?: number;
}
