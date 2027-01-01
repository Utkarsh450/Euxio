import type { ComponentMeta } from '@/registry/demo-kit';

export const announcementBarMeta: ComponentMeta = {
  slug: 'announcement-bar',
  name: 'Announcement bar',
  description: 'News above your page, one line at a time. It folds away when closed',
  version: '0.1.0',
  topic: 'landing',
  group: 'components',
  height: 360,
  keywords: 'banner notice news promo top header dismiss',
  hint: 'Use the arrows, or close it.',
  round: 30,
  preview: { at: [0.02, 0.05] },
};
