import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createFoggyWindow } from './foggy-window.engine';
import type { FoggyWindowProps } from './foggy-window.types';

/** A picture behind foggy glass. Wipe over it to see through. */
export function FoggyWindow({
  src,
  alt,
  brush = 58,
  heal = 12,
  drops = true,
  className,
  ...props
}: FoggyWindowProps) {
  const settings = useMemo(() => ({ src, brush, heal, drops }), [src, brush, heal, drops]);
  const { host, canvas } = useCanvasEngine(createFoggyWindow, settings);
  return (
    <div
      {...props}
      ref={host}
      className={cn('relative isolate touch-pan-y overflow-hidden bg-muted select-none', className)}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        draggable={false}
        className="size-full object-cover"
      />
      <CanvasLayer canvas={canvas} className="z-0" />
    </div>
  );
}
