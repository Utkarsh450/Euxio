import type { ComponentMeta } from '@/registry/demo-kit';

export const dotPictureMeta: ComponentMeta = {
  slug: 'dot-picture',
  name: 'Dot picture',
  description:
    'A picture printed in dots, letters or pixels, that turns real under the pointer and with a press',
  version: '0.1.0',
  group: 'components',
  height: 520,
  keywords: 'ascii halftone dither pixel image reveal lens hover print webgl',
  hint: 'Move over the picture, then press it.',
  round: 39,
  preview: { at: [0.47, 0.42] },
};
