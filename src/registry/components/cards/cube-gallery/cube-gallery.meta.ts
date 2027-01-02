import type { ComponentMeta } from '@/registry/demo-kit';

export const cubeGalleryMeta: ComponentMeta = {
  slug: 'cube-gallery',
  name: 'Cube gallery',
  description: 'A picture made of cubes. Press it, and they roll over to the next one in a wave',
  version: '0.1.0',
  group: 'components',
  height: 480,
  keywords: 'slideshow carousel tiles blocks 3d flip wave gallery images webgl',
  hint: 'Press anywhere on the picture, and move over it.',
  round: 38,
  preview: { at: [0.38, 0.45], action: 'tap' },
};
