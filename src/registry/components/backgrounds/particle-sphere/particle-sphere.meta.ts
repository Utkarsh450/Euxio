import type { ComponentMeta } from '@/registry/demo-kit';

export const particleSphereMeta: ComponentMeta = {
  slug: 'particle-sphere',
  name: 'Particle sphere',
  description:
    'A ball of fine grains. Brush through it and they scatter, flow around, and find their way back',
  version: '0.1.0',
  group: 'components',
  height: 600,
  keywords: 'particles orb ball 3d physics hero background interactive webgl dots',
  hint: 'Brush over it, click it, drag to spin it. Hold it, then let go.',
  round: 41,
  preview: { at: [0.36, 0.38], action: 'wipe' },
};
