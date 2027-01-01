import type { CSSProperties } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createCountdownEngine } from './particle-countdown.engine';
import { useCountdownSettings, useTimeLeft } from './particle-countdown.hook';
import { leftInWords, partsLeft } from './particle-countdown.time';
import type { ParticleCountdownProps } from './particle-countdown.types';

/** A countdown made of grains. Screen readers hear the time in words, and not every second. */
export function ParticleCountdown({
  to,
  onEnd,
  accent = '#4d7cdc',
  burst = 1,
  days = true,
  label = 'Countdown',
  className,
  style,
  ...props
}: ParticleCountdownProps) {
  const left = useTimeLeft(to, onEnd);
  const parts = partsLeft(left ?? 0, days);
  const digits = parts.map((part) => part.digits).join('');
  const settings = useCountdownSettings(digits, burst);
  const { host, canvas } = useCanvasEngine(createCountdownEngine, settings);
  const grain: CSSProperties & { '--accent-grain': string } = {
    '--accent-grain': accent,
    ...style,
  };

  return (
    <div
      {...props}
      role="timer"
      aria-label={label}
      style={grain}
      className={cn('w-full', className)}
    >
      <span className="sr-only">{left !== null && leftInWords(left)}</span>
      <div
        ref={host}
        aria-hidden
        style={{ aspectRatio: `${parts.length * 1.35} / 1`, opacity: left === null ? 0 : 1 }}
        className="relative isolate w-full transition-opacity duration-300"
      >
        {/* Larger than the numbers, so the grains have room to fly. */}
        <CanvasLayer canvas={canvas} className="z-0" />
      </div>
      <div
        aria-hidden
        style={{ gridTemplateColumns: `repeat(${parts.length}, minmax(0, 1fr))` }}
        className="mt-1 grid text-center text-xs text-muted-foreground sm:text-sm"
      >
        {parts.map(({ unit }) => (
          <span key={unit}>{unit}</span>
        ))}
      </div>
    </div>
  );
}
