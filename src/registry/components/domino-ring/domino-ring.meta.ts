import type { ComponentMeta } from '@/registry/demo-kit';

export const dominoRingMeta: ComponentMeta = {
  slug: 'domino-ring',
  name: 'Domino ring',
  description:
    'Tip one domino and the wave runs around your words both ways, meets, and stands up again',
  version: '0.1.0',
  topic: 'backgrounds',
  group: 'components',
  height: 328,
  keywords: 'chain reaction tiles fall physics wave colorful canvas',
  hint: 'Click any domino to tip it.',
  round: 19,
  preview: { at: [0.3, 0.2], action: 'topple', plain: true },
};
