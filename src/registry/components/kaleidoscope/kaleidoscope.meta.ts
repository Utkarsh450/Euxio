import type { ComponentMeta } from '@/registry/demo-kit';

export const kaleidoscopeMeta: ComponentMeta = {
  slug: 'kaleidoscope',
  name: 'Kaleidoscope',
  description: 'Colored glass between mirrors that turns with the pointer',
  version: '0.1.0',
  topic: 'backgrounds',
  group: 'components',
  height: 328,
  keywords: 'mirror pattern stained glass mosaic shader webgl hero',
  hint: 'Move to turn the glass, click to shake it, or hold to look closer.',
  round: 14,
  preview: { at: [0.5, 0.5], plain: true },
};
