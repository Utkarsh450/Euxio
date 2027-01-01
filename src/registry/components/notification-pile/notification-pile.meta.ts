import type { ComponentMeta } from '@/registry/demo-kit';

export const notificationPileMeta: ComponentMeta = {
  slug: 'notification-pile',
  name: 'Notification pile',
  description: 'A pile of messages that drops open, and rows you can flick away',
  version: '0.1.0',
  topic: 'feedback',
  group: 'blocks',
  height: 440,
  keywords: 'inbox messages stack swipe dismiss',
  hint: 'Press “Show all”, then flick a message to the side.',
  round: 8,
  workspace: true,
};
