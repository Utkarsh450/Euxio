import type { ComponentMeta } from '@/registry/demo-kit';

export const tileGalleryMeta: ComponentMeta = {
  slug: 'tile-gallery',
  name: 'Tile gallery',
  description:
    'A picture cut into thin tiles that turn over to the next one, in a ripple from your press',
  version: '0.1.0',
  group: 'components',
  height: 480,
  keywords: 'slideshow carousel mosaic cards ripple 3d flip wave gallery images webgl',
  hint: 'Press anywhere on the picture, and move over it.',
  round: 39,
  preview: { at: [0.38, 0.45], action: 'tap' },
};
