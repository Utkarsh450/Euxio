import type { ComponentPropsWithRef } from 'react';

/** Any in CSS except variables: of the upper side, of the lower side, and of grains that fly. */
export type SphereColors = readonly [top: string, bottom: string, flying: string];

export interface ParticleSphereProps extends ComponentPropsWithRef<'div'> {
  /** Without them the grains have the color of the text, and turn blue when they fly. */
  colors?: SphereColors;
  /** How many grains. Phones are fine with 20,000. */
  count?: number;
  /** How large each one is, in pixels. */
  grain?: number;
  /** How much its surface swells by itself: 0 is a perfect ball. */
  swell?: number;
  /** How far the pointer throws the grains. */
  force?: number;
}
