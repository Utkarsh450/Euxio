import type { ComponentPropsWithoutRef } from 'react';

export interface KoiPondProps extends ComponentPropsWithoutRef<'div'> {
  /** Any color CSS knows except variables. */
  water?: string;
  /** The spots of the fish. They take them in turn. */
  colors?: readonly string[];
  fish?: number;
  /** 1 is normal. */
  size?: number;
  /** 0 lets them rest. */
  speed?: number;
}
