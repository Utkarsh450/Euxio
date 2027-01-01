import type { ComponentMeta } from '@/registry/demo-kit';

export const salesBarsMeta: ComponentMeta = {
  slug: 'sales-bars',
  name: 'Sales bars',
  description: 'A day of sales, hour by hour. Point at one to read it',
  version: '0.1.0',
  topic: 'widgets',
  group: 'widgets',
  height: 280,
  keywords: 'widget revenue chart hours store',
  hint: 'Point at an hour.',
  round: 10,
  workspace: true,
};
