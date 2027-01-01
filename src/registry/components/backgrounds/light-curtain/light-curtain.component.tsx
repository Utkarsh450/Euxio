import { useMemo } from 'react';
import { ShaderBackdrop } from '@/registry/core/shader';
import { lightCurtainShader } from './light-curtain.shader';
import type { LightCurtainProps } from './light-curtain.types';

const palette = ['#2ee6a6', '#4d7cdc', '#a855f7'] as const;

/** Hanging folds of light, behind your content. The pointer lifts the hem. */
export function LightCurtain({
  colors = palette,
  height = 1,
  speed = 1,
  ...props
}: LightCurtainProps) {
  const values = useMemo(() => ({ uHeight: height }), [height]);
  return (
    <ShaderBackdrop
      {...props}
      fragment={lightCurtainShader}
      colors={colors}
      speed={speed}
      values={values}
    />
  );
}
