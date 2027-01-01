import type { ComponentMeta } from '@/registry/demo-kit';

export const dandelionMeta: ComponentMeta = {
  slug: 'dandelion',
  name: 'Dandelion',
  description: 'Seed heads that sway, and let their seeds fly when you blow',
  version: '0.1.0',
  topic: 'backgrounds',
  group: 'components',
  height: 328,
  keywords: 'flower seeds wind blow nature wish canvas hero',
  hint: 'Click a flower to blow, or sweep past it.',
  round: 16,
  preview: { at: [0.3, 0.3], action: 'tap', plain: true },
};
