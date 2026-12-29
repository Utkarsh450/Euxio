import type { ComponentPropsWithoutRef } from 'react';

export interface FanCard {
  id: string;
  /** What is on the picture. */
  label: string;
  src: string;
}

export interface CardFanProps extends Omit<
  ComponentPropsWithoutRef<'section'>,
  'children' | 'onChange'
> {
  /** Names the fan for screen readers. */
  label: string;
  cards: readonly FanCard[];
  /** The card in front at the start. */
  defaultIndex?: number;
  /** Degrees between two cards. */
  spread?: number;
  /** How far below the cards they are held, in card heights. */
  reach?: number;
  onChange?: (index: number) => void;
}
