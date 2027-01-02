import { useMemo, useRef, useState } from 'react';
import { playSound } from '@/registry/core/sound';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createDots } from './dot-picture.engine';
import type { DotPictureProps } from './dot-picture.types';

/** A picture printed in dots. Under the pointer they get finer and finer, until it is real. */
export function DotPicture({
  src,
  alt,
  look = 'dots',
  size = 8,
  ink,
  onRevealedChange,
  onClick,
  className,
  ...props
}: DotPictureProps) {
  const host = useRef<HTMLSpanElement>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const settings = useMemo(
    () => ({ src, look, size: Math.max(3, Math.min(32, size)), ink, isRevealed }),
    [src, look, size, ink, isRevealed],
  );
  const dots = useStage(host, createDots, settings);
  return (
    <button
      {...props}
      type="button"
      aria-label={`${alt}. Show the real picture`}
      aria-pressed={isRevealed}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        dots.current?.press(event.detail > 0 ? event.nativeEvent : null);
        playSound(isRevealed ? 'off' : 'on');
        setIsRevealed(!isRevealed);
        onRevealedChange?.(!isRevealed);
      }}
      className={cn(
        'relative block w-full cursor-pointer touch-pan-y overflow-hidden rounded-3xl bg-[#09090b] outline-none select-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ring',
        className,
      )}
    >
      {/* Below the print, for browsers that cannot draw it. */}
      <img
        src={src}
        alt=""
        draggable={false}
        className="absolute inset-0 size-full object-cover opacity-0 [&:only-child]:opacity-100"
      />
      <span ref={host} className="absolute inset-0 block" />
    </button>
  );
}
