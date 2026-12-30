import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface DotWaveProps extends Omit<ComponentPropsWithoutRef<'div'>, 'id'> {
  /** Changes when the content becomes something else. Then the wave runs. */
  state: string;
  children: ReactNode;
  /** The wave changes from one to the next on its way. */
  colors?: readonly string[];
  /** Pixels between two dots. */
  gap?: number;
  /** 1 is normal, 2 is twice as fast. */
  speed?: number;
}
