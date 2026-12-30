import { useMemo } from 'react';
import { TurningPicture } from '@/registry/core/picture-turn';
import type { ShaderColors } from '@/registry/core/shader';
import { blackHoleShader } from './black-hole.shader';
import type { BlackHoleProps } from './black-hole.types';

const dust: ShaderColors = ['#fff4dc', '#ffb057', '#c43d0c'];

/** A black hole over a picture. It follows the pointer, and a press lets it eat all of it. */
export function BlackHole({ mass = 1, colors = dust, speed = 1, ...props }: BlackHoleProps) {
  const values = useMemo(() => ({ uMass: mass }), [mass]);
  return (
    <TurningPicture
      {...props}
      fragment={blackHoleShader}
      colors={colors}
      speed={speed}
      values={values}
      leaves={1.5}
      arrives={1.5}
    />
  );
}
