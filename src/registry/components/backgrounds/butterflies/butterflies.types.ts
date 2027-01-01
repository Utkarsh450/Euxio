import type { ComponentPropsWithoutRef } from 'react';

export interface ButterfliesProps extends ComponentPropsWithoutRef<'div'> {
  /** The wings. They take them in turn. Any color CSS knows except variables. */
  colors?: readonly string[];
  count?: number;
  /** 1 is normal. */
  size?: number;
  /** How long they stay in one place. 1 is normal. */
  calm?: number;
}
