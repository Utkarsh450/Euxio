import type { ComponentMeta } from '@/registry/demo-kit';

export const seesawSwitchMeta: ComponentMeta = {
  slug: 'seesaw-switch',
  name: 'Seesaw switch',
  description:
    'A switch that tips like a seesaw. Light leaks out below it, and a sun of letters flies over and lands as the moon',
  version: '0.1.0',
  group: 'components',
  height: 560,
  keywords: 'toggle 3d rocker day night dark mode theme light glow ascii glyph sun moon tilt',
  hint: 'Press it or pull one end down. Brush over the sun.',
  round: 42,
  preview: { at: [0.05, 0.05] },
};
