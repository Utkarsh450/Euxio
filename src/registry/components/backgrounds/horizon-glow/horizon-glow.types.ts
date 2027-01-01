import type { BackdropProps, ShaderColors } from '@/registry/core/shader';

export interface HorizonGlowProps extends BackdropProps {
  /** From left to right, any three colors CSS knows. */
  colors?: ShaderColors;
  /** How high the top of the edge lies, from 0 at the bottom to 1 at the top. */
  height?: number;
  /** How far the light reaches. */
  glow?: number;
  /** How strongly the edge bends and ripples. 0 keeps it still. */
  bend?: number;
}
