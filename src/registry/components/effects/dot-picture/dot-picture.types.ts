import type { ComponentPropsWithRef } from 'react';

export type DotLook = 'dots' | 'letters' | 'dither';

export interface DotPictureProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'children' | 'onToggle'
> {
  /** One from another site must allow it with a CORS header. */
  src: string;
  /** What it shows, for people who cannot see it. */
  alt: string;
  look?: DotLook;
  /** From one dot to the next, in pixels. */
  size?: number;
  /** One color for all dots instead of those of the picture. Any in CSS except variables. */
  ink?: string;
  /** Runs when a press shows the real picture, or hides it again. */
  onRevealedChange?: (isRevealed: boolean) => void;
}
