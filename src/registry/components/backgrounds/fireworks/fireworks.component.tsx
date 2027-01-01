import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createFireworks } from './fireworks.engine';
import type { FireworksProps } from './fireworks.types';

const palette = ['#ff4d6d', '#ffb020', '#2fd6a3', '#3d9bff', '#b76bff', '#ff7a2f'] as const;

/** Fireworks behind your content. Click to send a rocket there, or hold for a larger one. */
export function Fireworks({
  colors = palette,
  every = 1,
  size = 1,
  className,
  children,
  ...props
}: FireworksProps) {
  const settings = useMemo(() => ({ colors, every, size }), [colors, every, size]);
  const { host, canvas } = useCanvasEngine(createFireworks, settings);
  return (
    <div {...props} ref={host} className={cn('relative isolate overflow-hidden', className)}>
      <CanvasLayer canvas={canvas} />
      {children}
    </div>
  );
}
