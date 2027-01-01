import type { ComponentMeta } from '@/registry/demo-kit';

export const particleCountdownMeta: ComponentMeta = {
  slug: 'particle-countdown',
  name: 'Particle countdown',
  description: 'The time until your launch in grains. Each second they burst into the next number',
  version: '0.1.0',
  topic: 'landing',
  group: 'blocks',
  height: 328,
  keywords: 'timer launch release date particles burst numbers clock',
  hint: 'Watch the seconds, or turn up the burst.',
  round: 33,
  preview: { at: [0.02, 0.05] },
};
