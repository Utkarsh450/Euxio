import type { ComponentPropsWithRef } from 'react';
import type { WallPicture } from '@/registry/core/picture-wall';

export type TilePicture = WallPicture;

export interface TileGalleryProps extends Omit<
  ComponentPropsWithRef<'section'>,
  'children' | 'onChange'
> {
  /** Two to twelve. Keep the list stable between renders. */
  pictures: readonly TilePicture[];
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Tiles from left to right. */
  columns?: number;
  label?: string;
}
