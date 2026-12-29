import type { ComponentPropsWithoutRef } from 'react';

export interface FoggyWindowProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  src: string;
  alt: string;
  /** How wide you wipe, in pixels. */
  brush?: number;
  /** Seconds until a wiped place is foggy again. 0 keeps it clear. */
  heal?: number;
  /** Water runs down the glass. */
  drops?: boolean;
}
