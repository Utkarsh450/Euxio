import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createJellyfish } from './jellyfish.engine';
import type { JellyfishProps } from './jellyfish.types';

const palette = ['#7c6bff', '#ff6fb1', '#38bdf8'] as const;

/** Jellyfish behind your content. They come to a quiet pointer, and a click startles them. */
export function Jellyfish({
  colors = palette,
  count = 9,
  size = 1,
  speed = 1,
  className,
  children,
  ...props
}: JellyfishProps) {
  const settings = useMemo(() => ({ colors, count, size, speed }), [colors, count, size, speed]);
  const { host, canvas } = useCanvasEngine(createJellyfish, settings);
  return (
    <div {...props} ref={host} className={cn('relative isolate overflow-hidden', className)}>
      <CanvasLayer canvas={canvas} />
      {children}
    </div>
  );
}
