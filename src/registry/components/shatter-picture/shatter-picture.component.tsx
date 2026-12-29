import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createShatter, ROOM } from './shatter-picture.engine';
import type { ShatterPictureProps } from './shatter-picture.types';

/** A picture made of glass. Hit it, or press Enter. Holding builds up more force. */
export function ShatterPicture({
  src,
  alt,
  radius = 24,
  mend = 1.1,
  force = 1,
  onBreak,
  className,
  style,
  ...props
}: ShatterPictureProps) {
  const settings = useMemo(
    () => ({ src, radius, mend, force, onBreak }),
    [src, radius, mend, force, onBreak],
  );
  const { host, canvas } = useCanvasEngine(createShatter, settings);
  return (
    <button
      type="button"
      {...props}
      style={{ borderRadius: radius, ...style }}
      className={cn(
        'relative block cursor-pointer touch-manipulation outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background',
        className,
      )}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        draggable={false}
        style={{ borderRadius: radius }}
        className="size-full object-cover"
      />
      <span
        ref={host}
        aria-hidden
        style={{ inset: `${-ROOM * 100}%` }}
        className="pointer-events-none absolute z-10"
      >
        <CanvasLayer canvas={canvas} className="z-0" />
      </span>
    </button>
  );
}
