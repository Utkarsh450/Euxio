import { useEffect, useMemo, useRef, useState } from 'react';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createSphere } from './glyph-sphere.engine';
import type { GlyphSphereProps } from './glyph-sphere.types';

const signs = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789{}[]<>/*+=#%&?!@$';
const hello = ['hello'] as const;
/** Milliseconds a word stays. */
const STAYS = 3600;

/** A ball made of letters. It ripples where you touch it, and when you press it, it says something. */
export function GlyphSphere({
  glyphs = signs,
  words = hello,
  color = '#4d7cdc',
  count = 900,
  speed = 1,
  className,
  onClick,
  ...props
}: GlyphSphereProps) {
  const host = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState(-1);
  const [isOpen, setIsOpen] = useState(false);
  const word = isOpen ? (words[at % Math.max(1, words.length)] ?? null) : null;
  const settings = useMemo(
    () => ({ glyphs, color, count: Math.round(Math.max(60, Math.min(4000, count))), speed, word }),
    [glyphs, color, count, speed, word],
  );
  const sphere = useStage(host, createSphere, settings);
  useEffect(() => {
    if (!isOpen) return undefined;
    const timer = setTimeout(() => setIsOpen(false), STAYS);
    return () => clearTimeout(timer);
  }, [isOpen]);

  return (
    <button
      type="button"
      aria-label="A ball of letters. Press it to read a word"
      {...props}
      onClick={(event) => {
        onClick?.(event);
        // The end of a drag is no press. A key is always one.
        const isDrag = event.detail > 0 && sphere.current?.wasDragged();
        if (event.defaultPrevented || isDrag) return;
        if (!isOpen) setAt(at + 1);
        setIsOpen(!isOpen);
      }}
      className={cn(
        'relative block size-96 max-w-full cursor-pointer touch-pan-y rounded-3xl font-mono outline-none select-none focus-visible:outline-3 focus-visible:outline-ring',
        className,
      )}
    >
      <span ref={host} className="absolute inset-0 block" />
      <output className="sr-only">{word}</output>
    </button>
  );
}
