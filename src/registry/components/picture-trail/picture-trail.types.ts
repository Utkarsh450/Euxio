import type { ComponentPropsWithoutRef } from 'react';

/** Your headline goes inside. The photos stay behind it. */
export interface PictureTrailProps extends ComponentPropsWithoutRef<'div'> {
  /** The addresses of the photos. They come one after the other. */
  pictures: readonly string[];
  /** Pixels the pointer moves from one photo to the next. */
  gap?: number;
  /** How wide a photo is, in pixels. */
  size?: number;
  /** A trail that runs by itself until somebody comes. */
  wanders?: boolean;
}
