import type { ComponentMeta } from '@/registry/demo-kit';

export const horizonGlowMeta: ComponentMeta = {
  slug: 'horizon-glow',
  name: 'Horizon glow',
  description:
    'The bright edge of a planet that bends to the pointer, ripples, and lets a sun rise',
  version: '0.1.0',
  topic: 'backgrounds',
  group: 'components',
  height: 328,
  keywords: 'planet arc sunrise light glow shader webgl hero',
  hint: 'Move along the edge, click for a wave, or hold for a sunrise.',
  round: 18,
  preview: { at: [0.5, 0.75], action: 'hold', plain: true },
};
