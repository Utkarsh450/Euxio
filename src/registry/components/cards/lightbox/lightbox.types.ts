import type { ComponentPropsWithoutRef } from 'react';

export interface LightboxPicture {
  id: string;
  /** The small one in the row. */
  src: string;
  /** What it shows. It is read out, and stands below the large one. */
  alt: string;
  /** A larger file for the whole screen. Left out, `src` is used. */
  full?: string;
}

export interface LightboxProps extends Omit<ComponentPropsWithoutRef<'ul'>, 'children'> {
  pictures: readonly LightboxPicture[];
}
