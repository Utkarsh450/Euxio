import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface CardStackItem {
  id: string;
  /** Shown on the front card and read by screen readers. */
  label: string;
  /** Fills the card. Use an image or other non-interactive content. */
  content: ReactNode;
}

export interface CardStackProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  items: readonly CardStackItem[];
  /** Front card. Leave out to let the stack manage it. */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Seconds between automatic moves. It waits while someone points at or focuses the stack. */
  autoPlay?: number;
  /** Distance between cards. 1 is the normal distance. */
  spread?: number;
  /** Slants the cards for a 3D look. */
  tilt?: boolean;
}
