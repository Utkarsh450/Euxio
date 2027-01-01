import type { ComponentMeta } from '@/registry/demo-kit';

export const sankeyChartMeta: ComponentMeta = {
  slug: 'sankey-chart',
  name: 'Sankey chart',
  description: 'Colored streams show where everything goes. Point at one to follow it',
  version: '0.1.0',
  topic: 'data',
  group: 'blocks',
  height: 456,
  keywords: 'flow streams analytics funnel',
  hint: 'Point at a stream or a name.',
  round: 9,
  workspace: true,
  preview: { at: [0.02, 0.05] },
};
