import type { ComponentMeta } from '@/registry/demo-kit';

export const agentEvalsMeta: ComponentMeta = {
  slug: 'agent-evals',
  name: 'Agent evals',
  description: 'Every test of an agent as a square. See what broke since the last version',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 488,
  keywords: 'tests benchmark quality regression score grid',
  hint: 'Choose a square, then use the arrow keys.',
  round: 31,
  workspace: true,
  preview: { at: [0.02, 0.05] },
};
