import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface PixelSwapProps extends Omit<ComponentPropsWithoutRef<'button'>, 'children'> {
  /** Shown first. Buttons and links do not work inside, because the whole card is a button. */
  front: ReactNode;
  back: ReactNode;
  /** The color of the pixels. */
  color?: string | undefined;
  /** Pixels from one side to the other. */
  columns?: number;
  /** Leave a short trail of pixels behind the pointer. */
  trail?: boolean;
  /** Seconds from one side to the other. */
  duration?: number;
}
