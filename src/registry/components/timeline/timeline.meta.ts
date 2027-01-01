import type { ComponentMeta } from '@/registry/demo-kit';

export const timelineMeta: ComponentMeta = {
  slug: 'timeline',
  name: 'Timeline',
  description: 'A line that fills as you scroll, and lights up each step it reaches',
  version: '0.1.0',
  topic: 'landing',
  group: 'blocks',
  height: 440,
  keywords: 'history roadmap milestones changelog steps scroll progress',
  hint: 'Scroll inside the box.',
  round: 30,
  preview: { at: [0.02, 0.05] },
};
