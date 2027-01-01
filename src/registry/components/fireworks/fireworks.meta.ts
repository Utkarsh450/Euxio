import type { ComponentMeta } from '@/registry/demo-kit';

export const fireworksMeta: ComponentMeta = {
  slug: 'fireworks',
  name: 'Fireworks',
  description: 'Rockets that burst where you click, and larger the longer you hold',
  version: '0.1.0',
  topic: 'backgrounds',
  group: 'components',
  height: 328,
  keywords: 'celebrate confetti rocket particles sparks party canvas hero',
  hint: 'Click to send a rocket, or hold for a larger one.',
  round: 15,
  preview: { at: [0.36, 0.3], action: 'burst', plain: true },
};
