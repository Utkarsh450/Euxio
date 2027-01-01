import type { ComponentMeta } from '@/registry/demo-kit';

export const livingGlobeMeta: ComponentMeta = {
  slug: 'living-globe',
  name: 'Living globe',
  description:
    'The earth in dots with its real day and night. Cities light up where the sun is gone',
  version: '0.1.0',
  topic: 'data',
  group: 'components',
  height: 408,
  keywords: 'world map earth 3d dots cities locations day night',
  hint: 'Drag the earth, or press a city.',
  round: 24,
  preview: { at: [0.05, 0.05], plain: true },
};
