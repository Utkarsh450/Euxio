import { useMemo } from 'react';
import { ShaderBackdrop, type ShaderColors } from '@/registry/core/shader';
import { cn } from '@/registry/core/utils';
import { plasmaBallShader } from './plasma-ball.shader';
import type { PlasmaBallProps } from './plasma-ball.types';

const violet: ShaderColors = ['#fff1ff', '#c65cff', '#4b2bff'];

/** A plasma ball. The bolts find the pointer, and holding it down pulls them into one. */
export function PlasmaBall({
  colors = violet,
  bolts = 7,
  speed = 1,
  className,
  ...props
}: PlasmaBallProps) {
  const values = useMemo(() => ({ uBolts: Math.min(10, Math.max(1, bolts)) }), [bolts]);
  return (
    <ShaderBackdrop
      {...props}
      fragment={plasmaBallShader}
      colors={colors}
      speed={speed}
      values={values}
      className={cn('aspect-square touch-none select-none', className)}
    />
  );
}
