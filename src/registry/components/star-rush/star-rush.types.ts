import type { BackdropProps, ShaderColors } from '@/registry/core/shader';

export interface StarRushProps extends BackdropProps {
  /** The colors of the stars, any three CSS knows. */
  colors?: ShaderColors;
  /** How many of the places have a star, from 0 to 1. */
  density?: number;
}
