import type { ComponentMeta } from '@/registry/demo-kit';

export const agentToolCallMeta: ComponentMeta = {
  slug: 'agent-tool-call',
  name: 'Agent tool call',
  description: 'One tool an agent used, in one line. Open it to see what went in and what came out',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 408,
  keywords: 'ai function call input output json arguments result retry mcp',
  hint: 'Open a call to see what went in and out. Let one fail under Customize.',
  round: 20,
  workspace: true,
};
