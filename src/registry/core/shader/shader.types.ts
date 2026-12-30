import type { ComponentPropsWithoutRef } from 'react';

/** Three colors, in any form CSS knows except variables. */
export type ShaderColors = readonly [string, string, string];

/** What every moving background shares. Children lie on top of it. */
export interface BackdropProps extends ComponentPropsWithoutRef<'div'> {
  /** How fast it moves. 1 is calm, 0 stands still. */
  speed?: number;
}

export interface ShaderSettings {
  /** The pointer leaves small taps behind it when it moves. */
  trail?: boolean | undefined;
  /** The address of a picture the fragment shader can read as `uPicture`. */
  picture?: string | undefined;
  colors: ShaderColors;
  speed: number;
  /** Numbers the fragment shader reads, by the name of their uniform. A function is asked every frame. */
  values: Readonly<Record<string, number | (() => number)>>;
}
