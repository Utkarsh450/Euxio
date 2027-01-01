import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { cn } from '@/registry/core/utils';
import { createDust } from './dust-away.engine';
import type { DustAwayProps } from './dust-away.types';

/** Whatever is inside turns to dust in its own colors. Bring it back, and the dust flies home. */
export function DustAway({
  gone,
  onGone,
  from = 'left',
  grain = 2.4,
  wind = 1,
  className,
  children,
  ...props
}: DustAwayProps) {
  const place = useRef<HTMLDivElement>(null);
  const thing = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ReturnType<typeof createDust>>(null);
  const still = useReducedMotion() ?? false;
  const settings = { gone, onGone, from, grain, wind };
  const latest = useRef(settings);

  useEffect(() => {
    latest.current = settings;
    engine.current?.change(settings);
  });
  useEffect(() => {
    if (!place.current || !thing.current || !canvas.current) return undefined;
    engine.current = createDust({
      place: place.current,
      thing: thing.current,
      canvas: canvas.current,
      settings: latest.current,
      still,
    });
    return () => {
      engine.current?.destroy();
      engine.current = null;
    };
  }, [still]);

  return (
    <div {...props} ref={place} className={cn('relative grid', className)}>
      <div ref={thing} inert={gone} className="min-h-0 min-w-0">
        {children}
      </div>
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none absolute -top-[150px] -left-[150px] z-10 max-w-none"
      />
    </div>
  );
}
