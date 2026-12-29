import { useMemo } from 'react';
import { ShaderBackdrop } from '@/registry/core/shader';
import { kaleidoscopeShader } from './kaleidoscope.shader';
import type { KaleidoscopeProps } from './kaleidoscope.types';

const palette = ['#ff3d81', '#2f6bff', '#ffb52e'] as const;

/** Colored glass between mirrors. Move to turn it, hold to look closer, tap to shake it. */
export function Kaleidoscope({
  colors = palette,
  mirrors = 8,
  size = 1,
  speed = 1,
  ...props
}: KaleidoscopeProps) {
  const values = useMemo(() => ({ uMirrors: mirrors, uGlass: size }), [mirrors, size]);
  return (
    <ShaderBackdrop
      {...props}
      fragment={kaleidoscopeShader}
      colors={colors}
      speed={speed}
      values={values}
    />
  );
}
