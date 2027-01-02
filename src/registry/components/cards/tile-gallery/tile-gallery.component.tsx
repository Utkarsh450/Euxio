import { PictureWall } from '@/registry/core/picture-wall';
import type { TileGalleryProps } from './tile-gallery.types';

/** Pictures cut into thin tiles. Each press turns them over to the next one, in a ripple. */
export function TileGallery(props: TileGalleryProps) {
  return <PictureWall {...props} shape="tile" />;
}
