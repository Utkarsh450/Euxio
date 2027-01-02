import { PictureWall } from '@/registry/core/picture-wall';
import type { CubeGalleryProps } from './cube-gallery.types';

/** Pictures on a wall of cubes. Each press rolls them over to the next one. */
export function CubeGallery(props: CubeGalleryProps) {
  return <PictureWall {...props} shape="cube" />;
}
