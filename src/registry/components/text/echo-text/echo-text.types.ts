import type { ComponentPropsWithoutRef } from 'react';

export interface EchoTextProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  text: string;
  /** One echo for each color, the nearest first. */
  colors?: readonly string[];
  /** How far the last echo swings out, as a part of the font size. */
  depth?: number;
  /** The echoes circle slowly while the pointer is away. */
  idle?: boolean;
}
