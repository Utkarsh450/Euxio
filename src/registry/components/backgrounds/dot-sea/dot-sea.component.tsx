import { useMemo } from 'react';
import { ShaderBackdrop } from '@/registry/core/shader';
import { dotSeaShader } from './dot-sea.shader';
import type { DotSeaProps } from './dot-sea.types';

/** A sea of dots behind your content. The pointer drops a stone in it. */
export function DotSea({ accent = '#4d7cdc', gap = 14, speed = 1, ...props }: DotSeaProps) {
  const values = useMemo(() => ({ uGap: gap }), [gap]);
  const colors = useMemo(() => [accent, accent, accent] as const, [accent]);
  return (
    <ShaderBackdrop
      {...props}
      fragment={dotSeaShader}
      colors={colors}
      speed={speed}
      values={values}
    />
  );
}
