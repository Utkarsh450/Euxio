import type { ComponentPropsWithoutRef } from 'react';

/** Put one thing in it, such as a button or a link. */
export interface MagneticProps extends ComponentPropsWithoutRef<'span'> {
  /** How far it comes toward the pointer, from 0 to 1. */
  strength?: number;
  /** How close the pointer has to be, in pixels around it. */
  reach?: number;
}
