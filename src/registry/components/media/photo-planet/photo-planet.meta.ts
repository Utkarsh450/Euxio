import type { ComponentMeta } from '@/registry/demo-kit';

export const photoPlanetMeta: ComponentMeta = {
  slug: 'photo-planet',
  name: 'Photo planet',
  description: 'A planet covered in pictures. Press one, and it peels off and comes to you',
  version: '0.1.0',
  group: 'components',
  height: 480,
  keywords: 'globe sphere gallery images 3d spin lightbox earth webgl portfolio',
  hint: 'Drag to spin it, and press a picture.',
  round: 38,
  preview: { at: [0.5, 0.5], plain: true },
};
