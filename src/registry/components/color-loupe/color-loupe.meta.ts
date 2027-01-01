import type { ComponentMeta } from '@/registry/demo-kit';

export const colorLoupeMeta: ComponentMeta = {
  slug: 'color-loupe',
  name: 'Color loupe',
  description: 'Look at a picture pixel by pixel, and keep the colors you like',
  version: '0.1.0',
  topic: 'input',
  group: 'blocks',
  height: 472,
  keywords: 'color picker eyedropper pixel magnifier palette hex oklch image',
  hint: 'Move over the picture and click to keep a color. Arrow keys work too.',
  round: 21,
  workspace: true,
};
