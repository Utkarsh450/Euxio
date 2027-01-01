import type { ComponentMeta } from '@/registry/demo-kit';

export const pricingCardsMeta: ComponentMeta = {
  slug: 'pricing-cards',
  name: 'Pricing cards',
  description: 'Plans side by side. The prices roll over when you switch to yearly',
  version: '0.1.0',
  topic: 'landing',
  group: 'blocks',
  height: 520,
  keywords: 'plans subscription billing monthly yearly toggle saas checkout',
  hint: 'Switch between Monthly and Yearly.',
  round: 30,
  preview: { at: [0.02, 0.05] },
};
