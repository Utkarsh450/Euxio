import type { ComponentMeta } from '@/registry/demo-kit';

export const waterWidgetMeta: ComponentMeta = {
  slug: 'water-widget',
  name: 'Water widget',
  description: 'Press to drink a glass and watch the waves rise',
  version: '0.1.0',
  topic: 'widgets',
  group: 'widgets',
  height: 280,
  keywords: 'widget drink health waves hydration',
  hint: 'Press it to drink a glass.',
  round: 10,
  preview: { at: [0.02, 0.05] },
};
