import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createSkyLanterns } from './sky-lanterns.engine';
import type { SkyLanternsProps } from './sky-lanterns.types';

const palette = ['#ff9a3c', '#ff7a45', '#ffb84d', '#f8685a'] as const;

/** Lanterns that rise behind your content. They drift away from the pointer, and a click lights another. */
export function SkyLanterns({
  colors = palette,
  count = 16,
  size = 1,
  speed = 1,
  className,
  children,
  ...props
}: SkyLanternsProps) {
  const settings = useMemo(() => ({ colors, count, size, speed }), [colors, count, size, speed]);
  const { host, canvas } = useCanvasEngine(createSkyLanterns, settings);
  return (
    <div {...props} ref={host} className={cn('relative isolate overflow-hidden', className)}>
      <CanvasLayer canvas={canvas} />
      {children}
    </div>
  );
}
