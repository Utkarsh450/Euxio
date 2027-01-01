import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface MarqueeProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** Each item needs a `key`. */
  children: ReactNode;
  /** Pixels in a second. */
  speed?: number;
  direction?: 'left' | 'right';
  paused?: boolean;
}
