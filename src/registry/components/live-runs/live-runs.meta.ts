import type { ComponentMeta } from '@/registry/demo-kit';

export const liveRunsMeta: ComponentMeta = {
  slug: 'live-runs',
  name: 'Live runs',
  description:
    'All runs of your agents in one list, each with a pulse that shows when it gets stuck',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 440,
  keywords: 'ai jobs tasks monitor status activity pulse queue pixel',
  hint: 'Watch the pulses. A flat one is stuck.',
  round: 26,
  workspace: true,
};
