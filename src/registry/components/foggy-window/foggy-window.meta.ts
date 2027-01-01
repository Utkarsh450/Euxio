import type { ComponentMeta } from '@/registry/demo-kit';

export const foggyWindowMeta: ComponentMeta = {
  slug: 'foggy-window',
  name: 'Foggy window',
  description: 'A picture behind steamed-up glass that you wipe clear',
  version: '0.1.0',
  topic: 'effects',
  group: 'components',
  height: 328,
  keywords: 'image steam rain glass wipe scratch reveal photo',
  hint: 'Wipe over the glass, or click for a clear spot.',
  round: 14,
  preview: { at: [0.38, 0.4], action: 'wipe' },
};
