import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createMeadow } from './meadow.engine';
import type { MeadowProps } from './meadow.types';

const palette = ['#b9d88a', '#3f8f4b', '#f0443a'] as const;

/** Grass that grows along the bottom, behind your content. Run through it, or click for a gust. */
export function Meadow({
  colors = palette,
  height = 0.42,
  wind = 1,
  className,
  children,
  ...props
}: MeadowProps) {
  const settings = useMemo(() => ({ colors, height, wind }), [colors, height, wind]);
  const { host, canvas } = useCanvasEngine(createMeadow, settings);
  return (
    <div {...props} ref={host} className={cn('relative isolate overflow-hidden', className)}>
      <CanvasLayer canvas={canvas} />
      {children}
    </div>
  );
}
