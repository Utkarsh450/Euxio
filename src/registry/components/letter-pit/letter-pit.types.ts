import type { ComponentPropsWithoutRef, Ref } from 'react';

export interface TileColor {
  fill: string;
  text: string;
}

export interface LetterPitActions {
  /** Throws every letter up in the air. */
  shake: () => void;
}

export interface LetterPitProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** Every letter gets a round tile. Their size follows the font size. */
  text: string;
  /** Used in turn. */
  colors?: readonly TileColor[];
  /** How hard letters fall. 1 is normal, 0 is weightless. */
  gravity?: number;
  /** How much of its speed a letter keeps when it bounces, from 0 to 1. */
  bounce?: number;
  /** For your own button that shakes the pit. */
  actionsRef?: Ref<LetterPitActions>;
}
