import type { ComponentMeta } from '@/registry/demo-kit';

export const ropeFlowMeta: ComponentMeta = {
  slug: 'rope-flow',
  name: 'Rope flow',
  description: 'The steps of an agent, tied together with ropes that hang, swing and carry light',
  version: '0.1.0',
  topic: 'agents',
  group: 'components',
  height: 408,
  keywords: 'ai agent workflow canvas nodes graph automation pipeline steps',
  hint: 'Brush a rope with the pointer, or drag a card.',
  round: 24,
  workspace: true,
  preview: { at: [0.5, 0.95], plain: true },
};
