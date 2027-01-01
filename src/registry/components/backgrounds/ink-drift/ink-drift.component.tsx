import { useMemo } from 'react';
import { ShaderBackdrop } from '@/registry/core/shader';
import { inkDriftShader } from './ink-drift.shader';
import type { InkDriftProps } from './ink-drift.types';

const palette = ['#ff5a36', '#7a3cff', '#1fa2ff'] as const;

/** Ink in water, behind your content. It turns around the pointer. */
export function InkDrift({
  colors = palette,
  scale = 1.6,
  strength = 0.9,
  speed = 1,
  ...props
}: InkDriftProps) {
  const values = useMemo(() => ({ uScale: scale, uStrength: strength }), [scale, strength]);
  return (
    <ShaderBackdrop
      {...props}
      fragment={inkDriftShader}
      colors={colors}
      speed={speed}
      values={values}
    />
  );
}
