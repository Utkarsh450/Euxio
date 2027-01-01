import type { ComponentMeta } from '@/registry/demo-kit';

export const contourMapMeta: ComponentMeta = {
  slug: 'contour-map',
  name: 'Contour map',
  description: 'A living map of height lines, with a hill under the pointer',
  version: '0.1.0',
  topic: 'backgrounds',
  group: 'components',
  height: 328,
  keywords: 'topographic lines terrain shader webgl hero',
  hint: 'Raise a hill, click to shake the ground, or hold for a mountain.',
  round: 12,
  preview: { at: [0.5, 0.5], plain: true },
};
