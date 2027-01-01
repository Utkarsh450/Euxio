import type { ComponentMeta } from '@/registry/demo-kit';

export const agentPlanMeta: ComponentMeta = {
  slug: 'agent-plan',
  name: 'Agent plan',
  description:
    'What an agent wants to do, step by step. Change it, approve it, then watch it happen',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 408,
  keywords: 'ai steps todo review approve reorder drag edit human in the loop',
  hint: 'Drag a step, click its text to change it, then approve the plan.',
  round: 20,
  workspace: true,
};
