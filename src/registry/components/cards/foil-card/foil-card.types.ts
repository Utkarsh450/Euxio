import type { ComponentPropsWithoutRef } from 'react';

export type Foil = 'rainbow' | 'gold' | 'silver' | 'aurora';
export type FoilPattern = 'waves' | 'rays' | 'grid';

export interface FoilCardProps extends ComponentPropsWithoutRef<'div'> {
  foil?: Foil;
  /** What is pressed into the foil. */
  pattern?: FoilPattern;
  /** How strong the foil shines, from 0 to 1. */
  shine?: number;
  /** The most it leans, in degrees. */
  max?: number;
}
