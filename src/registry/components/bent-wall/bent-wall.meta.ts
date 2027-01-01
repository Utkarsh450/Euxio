import type { ComponentMeta } from '@/registry/demo-kit';

export const bentWallMeta: ComponentMeta = {
  slug: 'bent-wall',
  name: 'Bent wall',
  description:
    'A wall of live tiles that bends around you. Drag to walk along it, and open a tile to use it',
  version: '0.1.0',
  topic: 'cards',
  group: 'components',
  height: 328,
  keywords: '3d gallery grid curved lens drag pan canvas infinite tiles zoom',
  hint: 'Drag the wall, or open a tile and use it.',
  round: 23,
  preview: { at: [0.5, 0.5], plain: true },
};
