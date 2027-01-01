import type { ComponentMeta } from '@/registry/demo-kit';

export const paperMarblingMeta: ComponentMeta = {
  slug: 'paper-marbling',
  name: 'Paper marbling',
  description: 'Paint that floats on water: drop it, grow rings, and comb it into feathers',
  version: '0.1.0',
  topic: 'backgrounds',
  group: 'components',
  height: 328,
  keywords: 'paint ink ebru drops comb colorful abstract canvas hero',
  hint: 'Move to comb the paint, click for a drop, or hold for rings.',
  round: 17,
  preview: { at: [0.3, 0.3], action: 'hold', plain: true },
};
