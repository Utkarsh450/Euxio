import type { ComponentPropsWithoutRef } from 'react';

export interface ZenGardenProps extends ComponentPropsWithoutRef<'div'> {
  /** Any color CSS knows except variables. It is dimmed on a dark page, like at night. */
  sand?: string;
  /** The teeth of the rake. */
  teeth?: number;
  /** Pixels between two teeth. */
  gap?: number;
}
