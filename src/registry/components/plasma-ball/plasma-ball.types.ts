import type { BackdropProps, ShaderColors } from '@/registry/core/shader';

export interface PlasmaBallProps extends Omit<BackdropProps, 'children'> {
  /** The core of the lightning, its glow, and the light in the glass. */
  colors?: ShaderColors;
  /** How many bolts there are when nobody touches it, from 1 to 10. */
  bolts?: number;
}
