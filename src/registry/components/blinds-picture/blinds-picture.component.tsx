import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createBlinds } from './blinds-picture.engine';
import type { BlindsPictureProps } from './blinds-picture.types';

/** A picture on slats, with another one behind it. Click it, or press Enter, to turn them over. */
export function BlindsPicture({
  front,
  back,
  alt,
  slats = 14,
  direction = 'vertical',
  radius = 24,
  onTurn,
  className,
  style,
  ...props
}: BlindsPictureProps) {
  const settings = useMemo(() => ({ slats, direction, onTurn }), [slats, direction, onTurn]);
  const { host, canvas } = useCanvasEngine(createBlinds, settings);
  return (
    <button
      type="button"
      aria-pressed={false}
      {...props}
      style={{ borderRadius: radius, ...style }}
      className={cn(
        'relative isolate block cursor-pointer touch-manipulation overflow-hidden bg-neutral-950 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background',
        className,
      )}
    >
      <img
        src={front}
        alt={alt}
        draggable={false}
        loading="lazy"
        className="size-full object-cover opacity-0"
      />
      <img
        src={back}
        alt=""
        draggable={false}
        loading="lazy"
        className="absolute inset-0 size-full opacity-0"
      />
      <span ref={host} aria-hidden className="pointer-events-none absolute inset-0">
        <CanvasLayer canvas={canvas} className="z-0" />
      </span>
    </button>
  );
}
