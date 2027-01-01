import type { ComponentMeta } from '@/registry/demo-kit';

export const letterPitMeta: ComponentMeta = {
  slug: 'letter-pit',
  name: 'Letter pit',
  description: 'Letters that fall, pile up and can be thrown around',
  version: '0.1.0',
  topic: 'effects',
  group: 'components',
  height: 328,
  keywords: 'physics gravity falling balls throw drag',
  hint: 'Grab a letter and throw it, or click between them.',
  round: 13,
  preview: { at: [0.5, 0.6], action: 'tap', plain: true },
};
