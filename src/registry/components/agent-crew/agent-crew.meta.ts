import type { ComponentMeta } from '@/registry/demo-kit';

export const agentCrewMeta: ComponentMeta = {
  slug: 'agent-crew',
  name: 'Agent crew',
  description: 'A whole team in one pill. Open it to see who does what, and who did when',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 440,
  keywords: 'team multi agent orchestrator subagents pill status activity cost',
  hint: 'Open the pill, then choose someone to see what was asked.',
  round: 32,
  workspace: true,
  preview: { at: [0.02, 0.05] },
};
