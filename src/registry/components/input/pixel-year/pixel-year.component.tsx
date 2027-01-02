import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { duration, ease } from '@/registry/core/motion';
import { RollingNumber } from '@/registry/core/rolling-number';
import { playSound } from '@/registry/core/sound';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createYear } from './pixel-year.engine';
import { WIDE } from './pixel-year.land';
import { island } from './pixel-year.months';
import { signAt } from './pixel-year.picture';
import { pixelYearStyles as styles } from './pixel-year.styles';
import type { PixelYearProps } from './pixel-year.types';

const inDegrees = (degrees: number) => `${degrees < 0 ? '−' : ''}${Math.abs(degrees)}°`;
/** The twelve signs begin a little inside of both edges. */
const FIRST = signAt(0) / WIDE;

/** From a place on the screen to a moment of the year. */
const momentAt = (x: number, track: HTMLElement) => {
  const box = track.getBoundingClientRect();
  const part = ((x - box.left) / box.width - FIRST) / (1 - FIRST * 2);
  return Math.max(0, Math.min(11, part * 11));
};

/** A month picker you want to play with: snow melts, trees bloom, and the lighthouse keeps turning. */
export function PixelYear({
  value,
  defaultValue = 3,
  onValueChange,
  months = island,
  label = 'Month',
  className,
  ...props
}: PixelYearProps) {
  const host = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue);
  const now = Math.max(0, Math.min(11, value ?? own));
  /** In the hand it stands between two months. */
  const [held, setHeld] = useState<number | null>(null);
  const settings = useMemo(
    () => ({ months, at: held ?? now, isHeld: held !== null }),
    [months, held, now],
  );
  useStage(host, createYear, settings);
  const month = months[now];

  function go(next: number) {
    const to = Math.max(0, Math.min(11, Math.round(next)));
    if (to === now) return;
    playSound('tick', to - 5);
    setOwn(to);
    onValueChange?.(to);
  }
  return (
    <div {...props} className={cn('@container w-full max-w-2xl', className)}>
      <div className={styles.root}>
        <div ref={host} aria-hidden className="absolute inset-0" />
        <div className={styles.head}>
          <span className={styles.note}>
            <AnimatePresence initial={false}>
              <motion.span
                key={now}
                initial={{ opacity: 0, filter: 'blur(4px)' }}
                animate={{ opacity: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, filter: 'blur(4px)' }}
                transition={{ duration: duration.reveal, ease: ease.arrive }}
              >
                {month?.note}
              </motion.span>
            </AnimatePresence>
          </span>
          <RollingNumber value={month?.degrees ?? 0} format={inDegrees} />
        </div>
        {/* A real slider, so keys and screen readers work without extra code. */}
        <input
          type="range"
          min={0}
          max={11}
          step={1}
          value={now}
          aria-label={label}
          aria-valuetext={
            month ? `${month.name}, ${inDegrees(month.degrees)}. ${month.note}` : undefined
          }
          onChange={(event) => held === null && go(event.target.valueAsNumber)}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            const at = momentAt(event.clientX, event.currentTarget);
            setHeld(at);
            go(at);
          }}
          onPointerMove={(event) => {
            if (held === null) return;
            const at = momentAt(event.clientX, event.currentTarget);
            setHeld(at);
            go(at);
          }}
          onPointerUp={() => setHeld(null)}
          onPointerCancel={() => setHeld(null)}
          className={styles.slider}
        />
      </div>
    </div>
  );
}
