import type { ComponentMeta } from '@/registry/demo-kit';

export const agentDiffMeta: ComponentMeta = {
  slug: 'agent-diff',
  name: 'Agent diff',
  description: 'What an agent changed in your files. Say yes or no to each one, or to all',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 408,
  keywords: 'ai code review patch git changes files approve reject accept human in the loop',
  hint: 'Approve a file, and the next one opens. Click a file to open or close it.',
  round: 20,
  workspace: true,
};
