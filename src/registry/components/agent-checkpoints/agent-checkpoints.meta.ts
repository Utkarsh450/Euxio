import type { ComponentMeta } from '@/registry/demo-kit';

export const agentCheckpointsMeta: ComponentMeta = {
  slug: 'agent-checkpoints',
  name: 'Agent checkpoints',
  description: 'Every step an agent saved. Go back to any of them, and forward again',
  version: '0.1.0',
  topic: 'agents',
  group: 'blocks',
  height: 440,
  keywords: 'history versions restore undo rollback snapshots',
  hint: 'Point at a step and go back to it.',
  round: 31,
  workspace: true,
  preview: { at: [0.02, 0.05] },
};
