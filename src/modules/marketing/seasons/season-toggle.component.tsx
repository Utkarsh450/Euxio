import { Pause, Play } from 'lucide-react';
import { useReducedMotion } from '@/shared/lib/use-reduced-motion';
import { useSeason } from '@/shared/lib/use-season';
import { useSeasonStore } from './seasons.store';

const names = { winter: 'snow', spring: 'petals', autumn: 'leaves' };

/** Stops what falls on every page. Not there in summer, when nothing falls. */
export function SeasonToggle({ className }: { className: string }) {
  const season = useSeason();
  const reducedMotion = useReducedMotion();
  const paused = useSeasonStore((state) => state.paused);
  const setPaused = useSeasonStore((state) => state.setPaused);
  if (!season || season === 'summer' || reducedMotion) return null;
  const Icon = paused ? Play : Pause;
  const label = `${paused ? 'Play' : 'Pause'} ${names[season]}`;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setPaused(!paused)}
      className={className}
    >
      <Icon aria-hidden className="size-3.5" />
    </button>
  );
}
