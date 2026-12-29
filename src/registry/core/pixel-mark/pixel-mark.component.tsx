import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { hues } from '@/registry/core/hues';
import { cn } from '@/registry/core/utils';
import { onStep } from './pixel-mark.clock';
import { lightAt, moves, SIDE, type PixelActivity } from './pixel-mark.patterns';

const colors: Readonly<Record<PixelActivity, string>> = {
  queued: 'currentColor',
  thinking: hues.blue,
  searching: hues.blue,
  writing: hues.blue,
  waiting: hues.amber,
  done: hues.green,
  failed: hues.red,
};
/** Pixels that are off can still be seen a little, like on a real display. */
const OFF = 0.13;
const pixels = Array.from({ length: SIDE * SIDE }, (_, index) => index);
const shown = (light: number) => String(OFF + light * (1 - OFF));
/** A step at which every pattern is easy to recognize, for people who prefer less motion. */
const STILL = 20;

/** A tiny display that shows what goes on. At the end its pixels gather into a check. Say it in words too. */
export function PixelMark({
  activity,
  color,
  className,
}: {
  activity: PixelActivity;
  /** Any CSS color. Left out, the activity decides. */
  color?: string;
  className?: string;
}) {
  const display = useRef<SVGSVGElement>(null);
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    const draw = (step: number) => {
      [...(display.current?.children ?? [])].forEach((pixel, index) => {
        if (pixel instanceof SVGElement) {
          pixel.style.opacity = shown(lightAt(activity, index, step));
        }
      });
    };
    draw(STILL);
    return still || !moves(activity) ? undefined : onStep(draw);
  }, [activity, still]);

  return (
    <svg
      ref={display}
      aria-hidden
      viewBox={`0 0 ${SIDE * 4 - 1} ${SIDE * 4 - 1}`}
      fill={color ?? colors[activity]}
      className={cn('size-4.5 shrink-0 transition-[fill] duration-300', className)}
    >
      {pixels.map((index) => (
        <rect
          key={index}
          x={(index % SIDE) * 4}
          y={Math.floor(index / SIDE) * 4}
          width="3"
          height="3"
          rx="0.5"
          opacity={shown(lightAt(activity, index, STILL))}
          className="transition-opacity duration-150"
        />
      ))}
    </svg>
  );
}
