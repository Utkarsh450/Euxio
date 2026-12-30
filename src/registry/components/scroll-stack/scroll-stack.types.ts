import type { ComponentPropsWithoutRef, ReactNode, RefObject } from 'react';

export interface StackCard {
  id: string;
  content: ReactNode;
}

export interface ScrollStackProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  cards: readonly StackCard[];
  /** Pixels between the top of the page and the first card that stops. */
  top?: number;
  /** Pixels of each card that still show above the next one. */
  peek?: number;
  /** The element that scrolls, when it is not the page. */
  container?: RefObject<HTMLElement | null>;
}
