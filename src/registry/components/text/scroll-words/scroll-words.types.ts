import type { ComponentPropsWithoutRef, RefObject } from 'react';

export interface ScrollWordsProps extends Omit<ComponentPropsWithoutRef<'p'>, 'children'> {
  children: string;
  /** How much of a word shows before it is its turn, from 0 to 1. */
  faint?: number;
  /** The element that scrolls, when it is not the page. */
  container?: RefObject<HTMLElement | null>;
}
