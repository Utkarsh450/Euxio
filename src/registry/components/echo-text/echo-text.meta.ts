import type { ComponentMeta } from '@/registry/demo-kit';

export const echoTextMeta: ComponentMeta = {
  slug: 'echo-text',
  name: 'Echo text',
  description: 'A headline with colored echoes that swing out behind it',
  version: '0.1.0',
  topic: 'text',
  group: 'components',
  height: 264,
  keywords: 'layers extrude shadow 3d headline',
  hint: 'Move the pointer around the word, then click it.',
  round: 13,
  preview: { at: [0.2, 0.2] },
};
