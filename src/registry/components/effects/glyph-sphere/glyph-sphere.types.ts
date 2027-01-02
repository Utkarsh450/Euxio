import type { ComponentPropsWithRef } from 'react';

export interface GlyphSphereProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'children' | 'color'
> {
  /** What the ball is made of. Up to 64 different characters, in any script. */
  glyphs?: string;
  /** Short ones. Each press opens the ball, and it spells the next of them. */
  words?: readonly string[];
  /** Of what is lit. Any CSS color except a variable. The rest has the color of the text. */
  color?: string;
  /** How many characters. */
  count?: number;
  /** 1 turns calmly, 0 stands still. */
  speed?: number;
}
