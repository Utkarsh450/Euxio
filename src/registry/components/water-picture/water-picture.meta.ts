import type { ComponentMeta } from '@/registry/demo-kit';

export const waterPictureMeta: ComponentMeta = {
  slug: 'water-picture',
  name: 'Water picture',
  description: 'A photo that lies under water, with rings where you touch it',
  version: '0.1.0',
  topic: 'effects',
  group: 'components',
  height: 328,
  keywords: 'image ripple liquid photo hover distortion webgl',
  hint: 'Draw on the water, click for a ring, or hold for a lens.',
  round: 13,
  preview: { at: [0.45, 0.55], action: 'tap' },
};
