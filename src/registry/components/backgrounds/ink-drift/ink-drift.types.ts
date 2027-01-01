import type { BackdropProps, ShaderColors } from '@/registry/core/shader';

export interface InkDriftProps extends BackdropProps {
  /** The colors, any three CSS knows. */
  colors?: ShaderColors;
  /** Higher makes the shapes smaller. */
  scale?: number;
  /** How much of the page it covers, from 0 to 1. */
  strength?: number;
}
