import type { ComponentMeta } from '@/registry/demo-kit';

export const pictureDropMeta: ComponentMeta = {
  slug: 'picture-drop',
  name: 'Picture drop',
  description:
    'Drop a picture and it gathers from thousands of pixels, soaks in like ink, weaves itself or comes up through water',
  version: '0.1.0',
  topic: 'input',
  group: 'components',
  height: 460,
  keywords: 'image upload cover photo dropzone file drag reveal pixel pixelated ink mosaic',
  hint: 'Drag a small picture into the box, or drop one of your own.',
  round: 26,
  preview: { at: [0.05, 0.05] },
};
