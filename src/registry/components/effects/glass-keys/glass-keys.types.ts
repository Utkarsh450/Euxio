import type { ComponentPropsWithoutRef } from 'react';
import type { ShaderColors } from '@/registry/core/shader';

export interface GlassBar {
  /** Stands below the key, and is what screen readers say. */
  name: string;
  detail?: string;
}

export interface GlassKey extends GlassBar {
  /** What stands on the key. The same key on a keyboard presses it. */
  letter: string;
  /** Makes it a link. */
  href?: string;
}

export interface GlassKeysProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** From one to seven. */
  keys: readonly GlassKey[];
  /** A long key below the others, for the space bar. */
  bar?: GlassBar | undefined;
  /** Any three colors CSS knows. Every key mixes them in its own way. */
  colors?: ShaderColors;
  /** How fast it moves inside the glass. 0 stands still. */
  speed?: number;
  /** How strongly the glass bends what is inside. */
  bend?: number;
  /** How far the keys lean toward the pointer. */
  tilt?: number;
  /** The name of the key that was pressed, with a pointer or a keyboard. */
  onPress?: (name: string) => void;
}
