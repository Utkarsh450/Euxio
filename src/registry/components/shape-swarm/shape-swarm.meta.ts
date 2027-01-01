import type { ComponentMeta } from '@/registry/demo-kit';

export const shapeSwarmMeta: ComponentMeta = {
  slug: 'shape-swarm',
  name: 'Shape swarm',
  description:
    'Thousands of glowing grains that build one shape after another and scatter from your finger',
  version: '0.1.0',
  topic: 'effects',
  group: 'components',
  height: 400,
  keywords: 'particles morph 3d points dots swarm sphere heart webgl',
  hint: 'Pick another shape, drag to turn it, or press to blow it apart.',
  round: 27,
  preview: { at: [0.03, 0.05] },
};
