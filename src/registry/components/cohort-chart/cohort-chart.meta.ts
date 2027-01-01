import type { ComponentMeta } from '@/registry/demo-kit';

export const cohortChartMeta: ComponentMeta = {
  slug: 'cohort-chart',
  name: 'Cohort chart',
  description: 'Shows how many people stay, month by month, in one glance',
  version: '0.1.0',
  topic: 'data',
  group: 'blocks',
  height: 520,
  keywords: 'retention heatmap analytics table',
  hint: 'Point at a square, or use the arrow keys.',
  round: 8,
  workspace: true,
  preview: { at: [0.02, 0.05] },
};
