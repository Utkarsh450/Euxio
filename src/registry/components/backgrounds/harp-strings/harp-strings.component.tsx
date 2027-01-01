import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { playSound } from '@/registry/core/sound';
import { cn } from '@/registry/core/utils';
import { createHarp, type HarpSettings } from './harp-strings.engine';
import type { HarpStringsProps } from './harp-strings.types';

const palette = ['#ff5a36', '#ff3d9a', '#7a5cff', '#1fa2ff'] as const;
/** The lowest and the highest note, in steps of the scale. */
const LOWEST = -5;
const NOTES = 14;

/** Strings behind your content. Sweep over them to play, or tap to strum them all. */
export function HarpStrings({
  strings = 32,
  colors = palette,
  pull = 34,
  idle = true,
  onPluck,
  className,
  children,
  ...props
}: HarpStringsProps) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const harp = useRef<ReturnType<typeof createHarp>>(null);
  const latest = useRef<HarpSettings | null>(null);
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    latest.current = {
      strings,
      colors,
      pull,
      idle,
      onPluck: (string) => {
        playSound('note', LOWEST + Math.round((string / Math.max(1, strings - 1)) * NOTES));
        onPluck?.(string);
      },
    };
    harp.current?.change(latest.current);
  }, [strings, colors, pull, idle, onPluck]);

  useEffect(() => {
    if (!host.current || !canvas.current || !latest.current) return undefined;
    harp.current = createHarp(host.current, canvas.current, latest.current, still);
    return () => {
      harp.current?.destroy();
      harp.current = null;
    };
  }, [still]);

  return (
    <div {...props} ref={host} className={cn('relative isolate overflow-hidden', className)}>
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-1 size-full transition-[color] duration-75"
      />
      {children}
    </div>
  );
}
