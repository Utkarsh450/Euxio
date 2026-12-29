import type { ComponentPropsWithoutRef } from 'react';

export interface SequinWallProps extends ComponentPropsWithoutRef<'div'> {
  /** The color of one side, and of the other. Any color CSS knows except variables. */
  front?: string;
  back?: string;
  /** Written with the sequins that show their back. */
  text?: string;
  /** Pixels from one sequin to the next. */
  size?: number;
  /** Light wanders over them, also when nobody touches them. */
  shimmer?: boolean;
}
