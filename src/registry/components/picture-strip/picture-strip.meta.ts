import type { ComponentMeta } from '@/registry/demo-kit';

export const pictureStripMeta: ComponentMeta = {
  slug: 'picture-strip',
  name: 'Picture strip',
  description: 'A row of slanted photos where the one you point at makes itself wide',
  version: '0.1.0',
  topic: 'cards',
  group: 'components',
  height: 400,
  keywords: 'gallery accordion expand images slices portfolio travel hover',
  hint: 'Point at another photo, or use Tab.',
  round: 28,
  preview: { at: [0.45, 0.5] },
};
