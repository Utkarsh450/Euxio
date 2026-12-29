import type { ComponentPropsWithoutRef } from 'react';

export interface WeightWaveProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  text: string;
  /** The weights to move between. Needs a variable font, such as Inter or your system font. */
  weights?: readonly [light: number, bold: number];
  /** How far the pointer is felt, in pixels. */
  reach?: number;
  /** How high the boldest letter rises, as a part of its size. */
  lift?: number;
  /** A slow wave while the pointer is away. */
  idle?: boolean;
}
