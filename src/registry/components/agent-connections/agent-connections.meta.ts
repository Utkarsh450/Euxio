import type { ComponentMeta } from '@/registry/demo-kit';

export const agentConnectionsMeta: ComponentMeta = {
  slug: 'agent-connections',
  name: 'Agent connections',
  description:
    'The MCP servers an agent can use, and for each of their tools: always, ask first or never',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 488,
  keywords: 'ai mcp servers tools permissions integrations connect settings pixel',
  hint: 'Open a server and choose what each tool may do.',
  round: 26,
  workspace: true,
};
