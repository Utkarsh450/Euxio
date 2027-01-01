import type { ComponentPropsWithoutRef } from 'react';

export interface GlowBorderProps extends ComponentPropsWithoutRef<'div'> {
  /** How near the pointer must come, in pixels. */
  reach?: number;
  /** How much of the edge lights up, in degrees. */
  spread?: number;
  /** Any CSS color. */
  color?: string;
}
