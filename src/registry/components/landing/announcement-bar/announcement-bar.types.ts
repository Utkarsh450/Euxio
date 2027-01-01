import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface Announcement {
  id: string;
  text: ReactNode;
  /** A link at the end of the line. */
  link?: { label: string; href: string };
}

export interface AnnouncementBarProps extends Omit<
  ComponentPropsWithoutRef<'section'>,
  'children'
> {
  messages: readonly Announcement[];
  /** Seconds each message stays. With 0, only the arrows change it. */
  every?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}
