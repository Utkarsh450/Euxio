import type { BackdropProps, ShaderColors } from '@/registry/core/shader';

export interface QuicksilverProps extends BackdropProps {
  /** What the metal reflects, any three colors CSS knows. */
  colors?: ShaderColors;
  /** The size of the drops. 1 is normal. */
  size?: number;
  /** How much color the metal takes on, from 0 for chrome to 1. */
  tint?: number;
}
