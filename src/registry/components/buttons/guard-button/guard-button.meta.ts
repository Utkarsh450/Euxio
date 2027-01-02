import type { ComponentMeta } from '@/registry/demo-kit';

export const guardButtonMeta: ComponentMeta = {
  slug: 'guard-button',
  name: 'Guard button',
  description: 'Hold to delete, while a small guard pushes back with all he has',
  version: '0.1.0',
  group: 'components',
  height: 400,
  keywords: 'delete hold confirm destructive character face cute playful danger',
  hint: 'Hold the button. Let go halfway to let him win.',
  round: 39,
  preview: { at: [0.55, 0.5], action: 'hold' },
};
