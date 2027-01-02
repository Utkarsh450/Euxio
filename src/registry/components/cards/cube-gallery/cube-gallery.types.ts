import type { ComponentPropsWithRef } from 'react';
import type { WallPicture } from '@/registry/core/picture-wall';

export type CubePicture = WallPicture;

export interface CubeGalleryProps extends Omit<
  ComponentPropsWithRef<'section'>,
  'children' | 'onChange'
> {
  /** Two to twelve. Keep the list stable between renders. */
  pictures: readonly CubePicture[];
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Cubes from left to right. */
  columns?: number;
  label?: string;
}
