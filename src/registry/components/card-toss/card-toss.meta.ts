import type { ComponentMeta } from '@/registry/demo-kit';

export const cardTossMeta: ComponentMeta = {
  slug: 'card-toss',
  name: 'Card toss',
  description:
    'Cards fly from one pile to the other and turn over in the air. Drag to send them back',
  version: '0.1.0',
  topic: 'cards',
  group: 'components',
  height: 328,
  keywords: '3d gallery pictures pile stack flip throw fly drag',
  hint: 'Click a pile, or drag the cards across.',
  round: 22,
  preview: { at: [0.3, 0.6], action: 'tap', plain: true },
};
