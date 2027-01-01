import { useMemo } from 'react';
import { ShaderBackdrop } from '@/registry/core/shader';
import { horizonGlowShader } from './horizon-glow.shader';
import type { HorizonGlowProps } from './horizon-glow.types';

const palette = ['#2f7bff', '#8b5cff', '#ff6a5c'] as const;

/** A glowing horizon behind your content. Click it for a wave, or hold for a sunrise. */
export function HorizonGlow({
  colors = palette,
  height = 0.4,
  glow = 1,
  bend = 1,
  speed = 1,
  ...props
}: HorizonGlowProps) {
  const values = useMemo(
    () => ({ uHeight: height, uGlow: glow, uBend: bend }),
    [height, glow, bend],
  );
  return (
    <ShaderBackdrop
      {...props}
      fragment={horizonGlowShader}
      colors={colors}
      speed={speed}
      values={values}
    />
  );
}
