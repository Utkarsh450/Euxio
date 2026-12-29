import type { ComponentPropsWithoutRef } from 'react';

export interface FairyLightsProps extends ComponentPropsWithoutRef<'div'> {
  /** The bulbs take them in turn. Any color CSS knows except variables. */
  colors?: readonly string[];
  /** How many strings hang there. */
  strings?: number;
  /** Pixels between two bulbs. */
  gap?: number;
  /** How hard the wind blows, from 0 to 1. */
  wind?: number;
  /** The bulbs glow a little brighter and darker. */
  twinkle?: boolean;
}
