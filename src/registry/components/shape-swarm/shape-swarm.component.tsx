import { useMemo, useRef } from 'react';
import type { ShaderColors } from '@/registry/core/shader';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createShapeSwarm } from './shape-swarm.engine';
import type { ShapeSwarmProps } from './shape-swarm.types';

const dusk: ShaderColors = ['#1f6bff', '#e8437f', '#ffae34'];

/** Grains that build a shape. Give it another one, and they fly over and build that. */
export function ShapeSwarm({
  shape,
  label,
  colors = dusk,
  count = 9000,
  grain = 1,
  className,
  ...props
}: ShapeSwarmProps) {
  const settings = useMemo(
    () => ({ shape, colors, count: Math.round(Math.min(20_000, Math.max(1, count))), grain }),
    [shape, colors, count, grain],
  );
  const host = useRef<HTMLDivElement>(null);
  useStage(host, createShapeSwarm, settings);
  return (
    <div
      {...(label ? { role: 'img', 'aria-label': label } : {})}
      {...props}
      ref={host}
      className={cn('relative isolate touch-pan-y select-none', className)}
    />
  );
}
