import type { ComponentPropsWithoutRef } from 'react';

export interface SkyLanternsProps extends ComponentPropsWithoutRef<'div'> {
  /** The paper. The lanterns take them in turn. Any color CSS knows except variables. */
  colors?: readonly string[];
  count?: number;
  /** 1 is normal. */
  size?: number;
  /** How fast they rise. 0 lets them hang in the air. */
  speed?: number;
}
