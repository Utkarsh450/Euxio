import type { ComponentPropsWithoutRef } from 'react';

export interface PaperMarblingProps extends ComponentPropsWithoutRef<'div'> {
  /** The drops take them in turn. Any color CSS knows except variables. */
  colors?: readonly string[];
  /** The size of a drop. 1 is normal. */
  size?: number;
  /** How far the paint follows the pointer. 1 is normal, 0 keeps it still. */
  comb?: number;
}
