import { useMemo } from 'react';
import { TurningPicture } from '@/registry/core/picture-turn';
import type { ShaderColors } from '@/registry/core/shader';
import { burnAwayShader } from './burn-away.shader';
import type { BurnAwayProps } from './burn-away.types';

const fire: ShaderColors = ['#fff3c4', '#ff9a2e', '#e8320a'];

/** Touch a picture and it catches fire there. The next one lies below the ashes. */
export function BurnAway({
  ragged = 1,
  duration = 2.6,
  colors = fire,
  speed = 1,
  ...props
}: BurnAwayProps) {
  const values = useMemo(() => ({ uRagged: ragged }), [ragged]);
  return (
    <TurningPicture
      {...props}
      fragment={burnAwayShader}
      colors={colors}
      speed={speed}
      values={values}
      leaves={duration}
      arrives={0}
    />
  );
}
