import type { ComponentPropsWithoutRef } from 'react';

export interface BlindsPictureProps extends Omit<ComponentPropsWithoutRef<'button'>, 'children'> {
  /** The picture in front, and the one on the other side of the slats. */
  front: string;
  back: string;
  alt: string;
  /** How many slats there are. */
  slats?: number;
  direction?: 'vertical' | 'horizontal';
  /** Pixels of the round corners. */
  radius?: number;
  onTurn?: (turned: boolean) => void;
}
