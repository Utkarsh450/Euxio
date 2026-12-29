import type { ComponentPropsWithoutRef } from 'react';

export interface ShatterPictureProps extends Omit<ComponentPropsWithoutRef<'button'>, 'children'> {
  src: string;
  alt: string;
  /** Pixels of the round corners. */
  radius?: number;
  /** Seconds until the pieces come back. 0 waits for the next click. */
  mend?: number;
  /** How hard the pieces fly. 1 is normal. */
  force?: number;
  onBreak?: () => void;
}
