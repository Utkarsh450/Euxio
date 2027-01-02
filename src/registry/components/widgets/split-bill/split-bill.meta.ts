import type { ComponentMeta } from '@/registry/demo-kit';

export const splitBillMeta: ComponentMeta = {
  slug: 'split-bill',
  name: 'Split bill',
  description: 'The bill prints out, and everyone tears off their own part of it',
  version: '0.1.0',
  group: 'widgets',
  height: 560,
  keywords: 'receipt payment restaurant share friends paper print tear checkout',
  hint: 'Print the bill, then pull a part off the paper.',
  round: 35,
  preview: { at: [0.05, 0.05] },
};
