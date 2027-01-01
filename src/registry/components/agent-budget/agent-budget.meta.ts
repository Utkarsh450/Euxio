import type { ComponentMeta } from '@/registry/demo-kit';

export const agentBudgetMeta: ComponentMeta = {
  slug: 'agent-budget',
  name: 'Agent budget',
  description: 'What a run has cost so far. At the limit it stops and asks before it spends more',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 408,
  keywords: 'ai cost tokens spend limit usage money billing cap',
  hint: 'Watch it reach its limit, then raise it.',
  round: 25,
  workspace: true,
};
