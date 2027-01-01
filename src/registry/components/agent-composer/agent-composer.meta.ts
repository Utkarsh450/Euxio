import type { ComponentMeta } from '@/registry/demo-kit';

export const agentComposerMeta: ComponentMeta = {
  slug: 'agent-composer',
  name: 'Agent composer',
  description: 'Write to an agent, mention others, add files, and stop it while it works',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 408,
  keywords: 'ai chat prompt input message mention attach files upload send stop',
  hint: 'Type @ to mention, drop a file on the box, and press Enter to send.',
  round: 20,
  workspace: true,
};
