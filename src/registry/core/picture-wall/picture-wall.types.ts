import type { ComponentPropsWithRef } from 'react';

export interface WallPicture {
  /** One from another site must allow it with a CORS header. */
  src: string;
  /** What it shows, for people who cannot see it. */
  alt: string;
  /** A name below it. */
  title?: string;
}

export interface PictureWallProps extends Omit<
  ComponentPropsWithRef<'section'>,
  'children' | 'onChange'
> {
  /** Two to twelve. Keep the list stable between renders. */
  pictures: readonly WallPicture[];
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Cubes or tiles from left to right. */
  columns?: number;
  label?: string;
}

export type WallShape = 'cube' | 'tile';
