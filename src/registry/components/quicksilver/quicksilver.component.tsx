import { useMemo } from 'react';
import { ShaderBackdrop } from '@/registry/core/shader';
import { quicksilverShader } from './quicksilver.shader';
import type { QuicksilverProps } from './quicksilver.types';

const palette = ['#ff7ac6', '#7aa8ff', '#ffd48a'] as const;

/** Liquid metal behind your content. Tap to add a drop, or hold to gather more of it. */
export function Quicksilver({
  colors = palette,
  size = 1,
  tint = 0.45,
  speed = 1,
  ...props
}: QuicksilverProps) {
  const values = useMemo(() => ({ uDrop: size, uTint: tint }), [size, tint]);
  return (
    <ShaderBackdrop
      {...props}
      fragment={quicksilverShader}
      colors={colors}
      speed={speed}
      values={values}
    />
  );
}
