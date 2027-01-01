import type { ComponentMeta } from '@/registry/demo-kit';

export const lightboxMeta: ComponentMeta = {
  slug: 'lightbox',
  name: 'Lightbox',
  description:
    'A photo grows out of its thumbnail to fill the screen, and goes back when you flick it away',
  version: '0.1.0',
  topic: 'cards',
  group: 'components',
  height: 400,
  keywords: 'gallery image zoom fullscreen modal photos viewer swipe',
  hint: 'Open a photo, then use the arrow keys or drag it down.',
  round: 29,
  preview: { at: [0.02, 0.05] },
};
