import { lazy } from 'react';
import { SafeLoad } from '@/modules/site/error-reports';
import type { Season } from '@/shared/lib/season';
import { PixelSnowfall } from './pixel-snowfall.component';
import type { FallPlace } from './seasons.place';

/** Only downloaded in autumn and spring. */
const PixelLeafFall = lazy(() => import('./pixel-leaf-fall.component'));

/** What falls in this season: snow, or leaves, or petals. Nothing falls in summer. */
export function SeasonSky({ season, place }: { season: Season; place: FallPlace }) {
  if (season === 'summer') return null;
  if (season === 'winter') return <PixelSnowfall place={place} />;
  return (
    <SafeLoad>
      <PixelLeafFall season={season} place={place} />
    </SafeLoad>
  );
}
