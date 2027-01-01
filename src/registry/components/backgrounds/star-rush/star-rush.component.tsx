import { useMemo } from 'react';
import { ShaderBackdrop } from '@/registry/core/shader';
import { starRushShader } from './star-rush.shader';
import type { StarRushProps } from './star-rush.types';

const palette = ['#5ea8ff', '#ff8fd0', '#ffb454'] as const;

/** Flying through stars, behind your content. Hold the pointer down to go much faster. */
export function StarRush({ colors = palette, density = 0.55, speed = 1, ...props }: StarRushProps) {
  const values = useMemo(() => ({ uDensity: density }), [density]);
  return (
    <ShaderBackdrop
      {...props}
      fragment={starRushShader}
      colors={colors}
      speed={speed}
      values={values}
    />
  );
}
