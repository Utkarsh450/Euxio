import type { ComponentPropsWithoutRef } from 'react';

export interface MagnetFieldProps extends ComponentPropsWithoutRef<'div'> {
  /** The color of the north pole, and of the south pole. Any color CSS knows except variables. */
  north?: string;
  south?: string;
  /** Pixels from one needle to the next. */
  gap?: number;
  /** How fast the magnet turns. 0 stops it. */
  speed?: number;
}
