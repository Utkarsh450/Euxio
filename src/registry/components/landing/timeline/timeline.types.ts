import type { ComponentPropsWithoutRef, ReactNode, RefObject } from 'react';

export interface TimelineItem {
  id: string;
  /** A year, a date or a short label. */
  when: string;
  title: string;
  content?: ReactNode;
}

export interface TimelineProps extends Omit<ComponentPropsWithoutRef<'ol'>, 'children'> {
  items: readonly TimelineItem[];
  /** How far down the screen the line reaches, from 0 at the top to 1 at the bottom. */
  reach?: number;
  /** The color of the line. */
  color?: string;
  /** The element that scrolls, when it is not the page. */
  container?: RefObject<HTMLElement | null>;
}
