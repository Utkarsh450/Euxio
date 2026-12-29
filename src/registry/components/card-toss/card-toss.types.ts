import type { ComponentPropsWithoutRef } from 'react';

export interface TossCard {
  id: string;
  /** What is on the picture. */
  label: string;
  src: string;
}

export interface CardTossProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'children' | 'onChange'
> {
  /** Names it for screen readers. */
  label: string;
  cards: readonly TossCard[];
  /** Tosses the cards over and back by itself. A pointer over it makes it wait. */
  playing?: boolean;
  /** How high they fly. */
  height?: number;
  /** How often a card turns over in the air. */
  flips?: number;
  /** How many cards lie on the right. */
  onChange?: (moved: number) => void;
}
