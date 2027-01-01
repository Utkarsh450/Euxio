import type { ComponentMeta } from '@/registry/demo-kit';

export const progressTrackerMeta: ComponentMeta = {
  slug: 'progress-tracker',
  name: 'Progress tracker',
  description: 'Shows each step, fills as you go, and lets you step back',
  version: '0.1.0',
  topic: 'feedback',
  group: 'components',
  height: 264,
  keywords: 'steps wizard',
  hint: 'Press “Continue”, then click an earlier step.',
  round: 4,
  workspace: true,
};
