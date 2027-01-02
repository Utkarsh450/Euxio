import { useMemo, useRef } from 'react';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createSphere } from './particle-sphere.engine';
import type { ParticleSphereProps } from './particle-sphere.types';

/** A ball of grains behind your words, or on its own. Every grain feels the pointer. */
export function ParticleSphere({
  colors,
  count = 11_000,
  grain = 2.7,
  swell = 1,
  force = 1,
  className,
  children,
  ...props
}: ParticleSphereProps) {
  const host = useRef<HTMLDivElement>(null);
  const [top, bottom, flying] = colors ?? [];
  const settings = useMemo(
    () => ({
      colors: top && bottom && flying ? ([top, bottom, flying] as const) : null,
      count: Math.round(Math.max(500, Math.min(90_000, count))),
      grain: Math.max(0.5, Math.min(8, grain)),
      swell: Math.max(0, Math.min(3, swell)),
      force: Math.max(0, Math.min(3, force)),
    }),
    [top, bottom, flying, count, grain, swell, force],
  );
  useStage(host, createSphere, settings);
  return (
    <div
      {...props}
      ref={host}
      className={cn(
        'relative isolate cursor-grab touch-pan-y overflow-hidden text-foreground select-none active:cursor-grabbing',
        className,
      )}
    >
      {children}
    </div>
  );
}
