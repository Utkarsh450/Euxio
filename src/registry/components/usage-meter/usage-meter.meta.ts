import type { ComponentMeta } from '@/registry/demo-kit';

export const usageMeterMeta: ComponentMeta = {
  slug: 'usage-meter',
  name: 'Usage meter',
  description: 'See what fills a limit. Point at a part for its share',
  version: '0.1.0',
  topic: 'data',
  group: 'blocks',
  height: 408,
  keywords: 'quota storage',
  hint: 'Point at a part, or press “Compact”.',
  round: 2,
  workspace: true,
};
