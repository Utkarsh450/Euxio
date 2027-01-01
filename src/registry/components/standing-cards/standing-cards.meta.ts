import type { ComponentMeta } from '@/registry/demo-kit';

export const standingCardsMeta: ComponentMeta = {
  slug: 'standing-cards',
  name: 'Standing cards',
  description:
    'Pictures that stand in a row in 3D. Point at one to see it, tip the whole row, or walk around it',
  version: '0.1.0',
  topic: 'cards',
  group: 'components',
  height: 328,
  keywords: '3d gallery domino pictures photos topple fall row vertical drag orbit',
  hint: 'Point at a card, click it to tip the row, or drag to walk around.',
  round: 22,
  preview: { at: [0.42, 0.45], plain: true },
};
