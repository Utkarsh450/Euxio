import type { ComponentMeta } from '@/registry/demo-kit';

export const starRushMeta: ComponentMeta = {
  slug: 'star-rush',
  name: 'Star rush',
  description: 'Stars drift past, and holding the pointer jumps to light speed',
  version: '0.1.0',
  topic: 'backgrounds',
  group: 'components',
  height: 328,
  keywords: 'space galaxy warp hyperspace starfield shader webgl hero',
  hint: 'Press and hold for light speed.',
  round: 13,
  preview: { at: [0.5, 0.5], action: 'hold', plain: true },
};
