import type { ComponentMeta } from '@/registry/demo-kit';

export const agentTaskMeta: ComponentMeta = {
  slug: 'agent-task',
  name: 'Agent task',
  description: 'A task that unfolds into live steps, and branches off with every retry',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 408,
  keywords: 'ai subtasks progress retry branch crew card',
  hint: 'Click its first line to fold it. Let it fail under Customize, then retry.',
  round: 11,
  workspace: true,
};
