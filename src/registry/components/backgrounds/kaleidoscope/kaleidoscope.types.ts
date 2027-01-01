import type { BackdropProps, ShaderColors } from '@/registry/core/shader';

export interface KaleidoscopeProps extends BackdropProps {
  /** The glass, any three colors CSS knows except variables. */
  colors?: ShaderColors;
  /** How many mirrored parts there are. */
  mirrors?: number;
  /** The size of the glass. 1 is normal. */
  size?: number;
}
