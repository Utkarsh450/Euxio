import type { ComponentMeta } from '@/registry/demo-kit';

export const glyphSphereMeta: ComponentMeta = {
  slug: 'glyph-sphere',
  name: 'Glyph sphere',
  description:
    'A turning ball of letters that ripples under the pointer, and opens to spell a word',
  version: '0.1.0',
  group: 'components',
  height: 460,
  keywords: 'text characters ascii globe ball 3d code matrix letters ai loading webgl hero',
  hint: 'Move over it, drag to turn it, and press it.',
  round: 37,
  preview: { at: [0.4, 0.42], plain: true },
};
