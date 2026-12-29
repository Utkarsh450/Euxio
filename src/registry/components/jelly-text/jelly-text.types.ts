import type { ComponentPropsWithoutRef } from 'react';

export interface JellyTextProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  text: string;
  /** The letters take them in turn. Leave it out to keep the color of your text. */
  colors?: readonly string[];
  /** How soft the letters are. 1 is normal, more wobbles longer. */
  softness?: number;
}
