import type { ComponentMeta } from '@/registry/demo-kit';

export const agentApprovalMeta: ComponentMeta = {
  slug: 'agent-approval',
  name: 'Agent approval',
  description: 'An agent asks before a risky step. Approve it, change it, or say no',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 408,
  keywords: 'ai human in the loop permission confirm risky command allow deny',
  hint: 'Edit the command, then approve or reject it. Let it fail under Customize.',
  round: 20,
  workspace: true,
};
