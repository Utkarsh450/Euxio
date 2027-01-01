import { useEffect, useRef } from 'react';
import { useIsDark } from '@/modules/site/theme-picker';
import { useReducedMotion } from '@/shared/lib/use-reduced-motion';
import { paintLeaves, type LeafMemory } from './leaf.painter';
import type { LeafSeason } from './leaf.shapes';
import type { FallPlace } from './seasons.place';
import { useSeasonStore } from './seasons.store';

/** Behind the content there are fewer and fainter ones, so it stays easy to read. */
const looks = {
  hero: { density: 0.27, strength: 1 },
  content: { density: 0.14, strength: 0.75 },
  library: { density: 0.1, strength: 0.6 },
};

/** Leaves in autumn and petals in spring. They fill the element around them. */
export default function PixelLeafFall({ season, place }: { season: LeafSeason; place: FallPlace }) {
  const theme = useIsDark() ? 'dark' : 'light';
  const paused = useSeasonStore((state) => state.paused);
  const moving = !useReducedMotion() && !paused;
  const canvas = useRef<HTMLCanvasElement>(null);
  const memory = useRef<LeafMemory>({ leaves: [], time: 0, size: '' });

  useEffect(() => {
    if (!canvas.current) return undefined;
    const look = { season, theme, moving, ...looks[place] } as const;
    return paintLeaves(canvas.current, look, memory.current);
  }, [season, theme, moving, place]);

  return <canvas ref={canvas} className="relative block size-full" />;
}
