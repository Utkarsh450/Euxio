import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createSequinWall } from './sequin-wall.engine';
import type { SequinWallProps } from './sequin-wall.types';

/** A wall of sequins. Stroke them to turn them over, or click to send a wave through them. */
export function SequinWall({
  front = '#ff4f8b',
  back = '#ffd25e',
  text = '',
  size = 18,
  shimmer = true,
  className,
  children,
  ...props
}: SequinWallProps) {
  const settings = useMemo(
    () => ({ front, back, text, size, shimmer }),
    [front, back, text, size, shimmer],
  );
  const { host, canvas } = useCanvasEngine(createSequinWall, settings);
  return (
    <div
      {...props}
      ref={host}
      className={cn('relative isolate touch-pan-y overflow-hidden select-none', className)}
    >
      <CanvasLayer canvas={canvas} />
      {text && <span className="sr-only">{text}</span>}
      {children}
    </div>
  );
}
