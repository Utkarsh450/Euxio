import type { ComponentMeta } from '@/registry/demo-kit';

export const agentThinkingMeta: ComponentMeta = {
  slug: 'agent-thinking',
  name: 'Agent thinking',
  description: 'Its thoughts pass by while it works, then fold into one line you can open',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 400,
  keywords: 'reasoning chain of thought streaming collapse',
  hint: 'Open it while it thinks, or wait until it is done.',
  round: 31,
  workspace: true,
  preview: { at: [0.02, 0.05] },
};
