import type { ComponentMeta } from '@/registry/demo-kit';

export const voiceBeadsMeta: ComponentMeta = {
  slug: 'voice-beads',
  name: 'Voice beads',
  description: 'Hundreds of glass beads lie in a prompt bar, and your voice makes them jump',
  version: '0.1.0',
  group: 'blocks',
  height: 420,
  keywords:
    'voice assistant ai microphone audio visualizer physics particles beads prompt reactive',
  hint: 'Press the microphone, and push the beads around.',
  round: 40,
  workspace: true,
  preview: { at: [0.05, 0.05] },
};
