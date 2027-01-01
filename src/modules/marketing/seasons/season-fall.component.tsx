import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useIsDark } from '@/modules/site/theme-picker';
import { useReducedMotion } from '@/shared/lib/use-reduced-motion';
import { useSeason } from '@/shared/lib/use-season';
import { SeasonSky } from './season-sky.component';
import { settle } from './seasons.engine';
import type { Heap } from './seasons.heap';
import { materialOf } from './seasons.material';
import type { FallPlace } from './seasons.place';
import { BLEND, blendSky, reachGround } from './seasons.sky';
import { useSeasonStore } from './seasons.store';

interface SeasonFallProps {
  place?: FallPlace;
  /** For a layout that stays while only some of its pages have it. */
  on?: boolean;
  children: ReactNode;
}

/** The footer holds a `SeasonGround`, outside this component. */
const findGround = () => document.querySelector<HTMLCanvasElement>('canvas[data-season-ground]');

/**
 * Snow in winter, petals in spring and leaves in autumn fall behind the content,
 * and settle on every element that holds a `SeasonCap`. Nothing falls in summer.
 * It starts a little higher, so it blends into what falls above.
 * With reduced motion nothing moves.
 */
export function SeasonFall({ place = 'content', on = true, children }: SeasonFallProps) {
  const season = useSeason();
  const falling = on && season !== 'summer' ? season : null;
  const theme = useIsDark() ? 'dark' : 'light';
  const reducedMotion = useReducedMotion();
  const paused = useSeasonStore((state) => state.paused);
  const scene = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  // Kept here, so the piles stay when the theme changes or it is paused.
  const [heaps] = useState(() => new WeakMap<Element, Heap>());
  const moving = !paused && !reducedMotion;

  useEffect(() => {
    if (!falling || !scene.current) return undefined;
    const material = materialOf(falling, theme);
    return settle(scene.current, findGround(), { material, moving }, heaps);
  }, [falling, theme, moving, heaps]);

  useEffect(() => {
    if (!falling || !layer.current || !sky.current) return undefined;
    const stopBlending = blendSky(layer.current, sky.current);
    const ground = findGround();
    const stopReaching =
      ground && scene.current ? reachGround(scene.current, layer.current, ground) : undefined;
    return () => {
      stopBlending();
      stopReaching?.();
    };
  }, [falling]);

  return (
    <div ref={scene} className="relative isolate">
      {falling && (
        <div
          ref={layer}
          aria-hidden
          data-season-fall={falling}
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 overflow-x-clip"
          style={{ top: -BLEND }}
        >
          <div ref={sky} className="sticky top-0 h-dvh max-h-full">
            <SeasonSky season={falling} place={place} />
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
