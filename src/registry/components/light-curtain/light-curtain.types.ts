import type { BackdropProps, ShaderColors } from '@/registry/core/shader';

export interface LightCurtainProps extends BackdropProps {
  /** The colors, any three CSS knows. */
  colors?: ShaderColors;
  /** How far up the light reaches. 1 is about half of the height. */
  height?: number;
}
