import { useMemo } from 'react';
import { ShaderBackdrop } from '@/registry/core/shader';
import { contourMapShader } from './contour-map.shader';
import type { ContourMapProps } from './contour-map.types';

/** Height lines in the color of your text, behind your content. */
export function ContourMap({
  accent = '#ff6a1f',
  scale = 1.7,
  lines = 22,
  speed = 1,
  ...props
}: ContourMapProps) {
  const values = useMemo(() => ({ uScale: scale, uLines: lines }), [scale, lines]);
  const colors = useMemo(() => [accent, accent, accent] as const, [accent]);
  return (
    <ShaderBackdrop
      {...props}
      fragment={contourMapShader}
      colors={colors}
      speed={speed}
      values={values}
    />
  );
}
