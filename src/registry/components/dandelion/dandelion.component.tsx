import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createDandelion } from './dandelion.engine';
import type { DandelionProps } from './dandelion.types';

/** Seed heads behind your content. A quick stroke takes seeds along. Click or hold to blow. */
export function Dandelion({
  color = '#b3743a',
  flowers = 4,
  size = 1,
  wind = 1,
  className,
  children,
  ...props
}: DandelionProps) {
  const settings = useMemo(() => ({ color, flowers, size, wind }), [color, flowers, size, wind]);
  const { host, canvas } = useCanvasEngine(createDandelion, settings);
  return (
    <div {...props} ref={host} className={cn('relative isolate overflow-hidden', className)}>
      <CanvasLayer canvas={canvas} />
      {children}
    </div>
  );
}
