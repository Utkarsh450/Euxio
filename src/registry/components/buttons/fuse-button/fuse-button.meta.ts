import type { ComponentMeta } from '@/registry/demo-kit';

export const fuseButtonMeta: ComponentMeta = {
  slug: 'fuse-button',
  name: 'Fuse button',
  description: 'Hold it and a spark runs along the fuse. Let go in time and it goes out in smoke',
  version: '0.1.0',
  group: 'components',
  height: 264,
  keywords: 'hold press long confirm delete deploy danger spark burn timer',
  hint: 'Press and hold. Let go halfway to put it out.',
  round: 35,
  workspace: true,
  preview: { at: [0.5, 0.5], action: 'hold' },
};
