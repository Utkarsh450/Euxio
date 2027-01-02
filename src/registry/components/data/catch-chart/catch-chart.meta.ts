import type { ComponentMeta } from '@/registry/demo-kit';

export const catchChartMeta: ComponentMeta = {
  slug: 'catch-chart',
  name: 'Catch chart',
  description: 'Draw a loop around some dots, and they drop into a chart of their own',
  version: '0.1.0',
  group: 'blocks',
  height: 500,
  keywords: 'scatter plot lasso select filter data analytics dashboard drag dots',
  hint: 'Draw a loop around some of the dots.',
  round: 35,
  workspace: true,
  preview: { at: [0.05, 0.05] },
};
