import type { ComponentMeta } from '@/registry/demo-kit';

export const agentContextMeta: ComponentMeta = {
  slug: 'agent-context',
  name: 'Agent context',
  description: 'What a model has in mind right now, how much room each part takes, and what can go',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 408,
  keywords: 'ai context window tokens model memory limit compact',
  hint: 'Point at a part, or take one out to make room.',
  round: 25,
  workspace: true,
};
