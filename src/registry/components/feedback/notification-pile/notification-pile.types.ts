import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface PileItem {
  id: string;
  title: string;
  text?: string;
  /** Short, for example "2m". */
  time?: string;
  /** A picture or an icon. It fills a rounded square. */
  icon?: ReactNode;
}

export interface NotificationPileProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** The newest one first. */
  items: readonly PileItem[];
  onDismiss: (id: string) => void;
  label?: string;
  defaultOpen?: boolean;
  /** Shown when every message is gone. */
  emptyText?: string;
}
