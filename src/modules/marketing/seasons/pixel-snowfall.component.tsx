import { lazy } from 'react';
import { SafeLoad } from '@/modules/site/error-reports';
import { useIsDark } from '@/modules/site/theme-picker';
import { useCanvasRecovery } from '@/shared/lib/use-canvas-recovery';
import type { FallPlace } from './seasons.place';
import { useSeasonStore } from './seasons.store';

/** Only downloaded in winter. */
const PixelSnow = lazy(() => import('@/shared/vendor/react-bits/pixel-snow'));

/** React Bits' own default is 0.5. Behind the content there is less, so it stays easy to read. */
const densities = { hero: 0.2, content: 0.11, library: 0.08 };
/** Their own colors in dark mode. */
const colors = { dark: { color: '#8194b0' }, light: { color: '#7fa3cf', lightMode: true } };

/** The same snow everywhere on the page. It fills the element around it. */
export function PixelSnowfall({ place }: { place: FallPlace }) {
  const theme = useIsDark() ? 'dark' : 'light';
  const paused = useSeasonStore((state) => state.paused);
  const { ref, version } = useCanvasRecovery();

  return (
    <div ref={ref} className="size-full">
      <SafeLoad>
        <PixelSnow key={version} density={densities[place]} paused={paused} {...colors[theme]} />
      </SafeLoad>
    </div>
  );
}
