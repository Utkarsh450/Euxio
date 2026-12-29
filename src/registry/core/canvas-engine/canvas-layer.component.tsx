import type { RefObject } from 'react';
import { cn } from '@/registry/core/utils';

/** The canvas of an effect. Its short color transition reports when the theme changes. */
export function CanvasLayer({
  canvas,
  className,
}: {
  canvas: RefObject<HTMLCanvasElement | null>;
  className?: string;
}) {
  return (
    <canvas
      ref={canvas}
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 -z-1 size-full transition-[color] duration-75',
        className,
      )}
    />
  );
}
