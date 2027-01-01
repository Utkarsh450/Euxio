import type { ComponentMeta } from '@/registry/demo-kit';

export const burnAwayMeta: ComponentMeta = {
  slug: 'burn-away',
  name: 'Burn away',
  description: 'Touch a photo and it catches fire there, until the next one shows below the ashes',
  version: '0.1.0',
  topic: 'effects',
  group: 'components',
  height: 400,
  keywords: 'fire flame photo gallery burn reveal ash ember transition webgl shader',
  hint: 'Press the picture where the fire should begin.',
  round: 27,
  preview: { at: [0.44, 0.6], action: 'tap' },
};
