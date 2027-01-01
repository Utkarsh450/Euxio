import type { ComponentMeta } from '@/registry/demo-kit';

export const ribbedGlassMeta: ComponentMeta = {
  slug: 'ribbed-glass',
  name: 'Ribbed glass',
  description:
    'A pane of ribbed glass slides over a picture, bends it, and shivers when you tap it',
  version: '0.1.0',
  topic: 'effects',
  group: 'components',
  height: 328,
  keywords: 'fluted reeded refraction photo image reveal compare shader webgl',
  hint: 'Move to slide the glass, tap it for a shiver, or hold for wide ribs.',
  round: 22,
  preview: { at: [0.45, 0.5], plain: true },
};
