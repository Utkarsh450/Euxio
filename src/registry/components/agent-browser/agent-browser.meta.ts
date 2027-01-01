import type { ComponentMeta } from '@/registry/demo-kit';

export const agentBrowserMeta: ComponentMeta = {
  slug: 'agent-browser',
  name: 'Agent browser',
  description: 'Watch an agent use a website with its own pointer, and take over any time',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 440,
  keywords: 'computer use website pointer cursor takeover live view',
  hint: 'Press Take over, then use the page yourself.',
  round: 31,
  workspace: true,
  preview: { at: [0.02, 0.05] },
};
