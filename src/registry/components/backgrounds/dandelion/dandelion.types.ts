import type { ComponentPropsWithoutRef } from 'react';

export interface DandelionProps extends ComponentPropsWithoutRef<'div'> {
  /** The little hearts of the seeds. Any color CSS knows except variables. */
  color?: string;
  /** How many flowers there are. */
  flowers?: number;
  /** 1 is normal. */
  size?: number;
  /** 1 is a light breeze. 0 is still air. */
  wind?: number;
}
