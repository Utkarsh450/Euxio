import type { ComponentPropsWithoutRef } from 'react';

export interface NeonTextProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  text: string;
  /** The words take them in turn. Any color CSS knows. */
  colors?: readonly string[];
  /** How far the light reaches. 1 is normal. */
  glow?: number;
  /** Now and then a letter has a bad contact. */
  flicker?: boolean;
}
