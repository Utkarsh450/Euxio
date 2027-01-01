import type { ComponentPropsWithoutRef } from 'react';

export interface StandingCard {
  id: string;
  /** What is on the picture. */
  label: string;
  src: string;
}

export interface StandingCardsProps extends Omit<
  ComponentPropsWithoutRef<'section'>,
  'children' | 'onSelect'
> {
  /** Names the row for screen readers. */
  label: string;
  cards: readonly StandingCard[];
  /** The space between two cards, as a part of their width. */
  gap?: number;
  /** How hard a click pushes. 0 lets them stand. */
  push?: number;
  /** Seconds they lie before they stand up again. */
  rest?: number;
  onSelect?: (id: string) => void;
}
