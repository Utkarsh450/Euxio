import type { ComponentPropsWithoutRef } from 'react';

export type MarkerLook = 'highlight' | 'underline' | 'circle' | 'strike';

export interface MarkerTextProps extends ComponentPropsWithoutRef<'span'> {
  look?: MarkerLook;
  /** The ink. Any CSS color. */
  color?: string;
  /** Seconds before the hand starts, so several do not move at once. */
  delay?: number;
}
