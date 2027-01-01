import type { ComponentPropsWithoutRef } from 'react';

export interface MeadowProps extends ComponentPropsWithoutRef<'div'> {
  /** The grass at the back and at the front, and the flowers. Any color CSS knows except variables. */
  colors?: readonly [back: string, front: string, flowers: string];
  /** How high it grows, as a part of the height. */
  height?: number;
  /** 1 is a light breeze. 0 is still air. */
  wind?: number;
}
