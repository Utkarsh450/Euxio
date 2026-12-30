import type { ComponentPropsWithoutRef } from 'react';

export interface StripPicture {
  id: string;
  src: string;
  title: string;
  /** A second line, below the title. */
  note?: string;
}

export interface PictureStripProps extends Omit<
  ComponentPropsWithoutRef<'section'>,
  'children' | 'onSelect'
> {
  pictures: readonly StripPicture[];
  /** What they are, for screen readers. */
  label: string;
  /** The one that is wide at first. */
  defaultOpen?: number;
  /** How far the edges lean, in degrees. 0 is upright. */
  slant?: number;
  /** Somebody pressed the wide one. */
  onSelect?: (picture: StripPicture) => void;
}
