import { lazy } from 'react';
import { SafeLoad } from '@/modules/site/error-reports';
import { SeasonSky, SeasonToggle } from '@/modules/marketing/seasons';
import { useIsDark } from '@/modules/site/theme-picker';
import { useCanvasRecovery } from '@/shared/lib/use-canvas-recovery';
import { useSeason } from '@/shared/lib/use-season';
import { homeHeroStyles as styles } from './home-hero.styles';

/** Only downloaded in summer. */
const DotGrid = lazy(() => import('@/shared/vendor/react-bits/dot-grid'));

/** React Bits' own defaults in dark mode. Light mode only changes the colors. */
const dotColors = { dark: {}, light: { baseColor: '#d2d2d7', activeColor: '#1d1d1f' } };

/** Snow in winter, petals in spring, the dot grid in summer and leaves in autumn. */
export function HomeHeroBackground() {
  const theme = useIsDark() ? 'dark' : 'light';
  const season = useSeason();
  const { ref, version } = useCanvasRecovery();

  return (
    <>
      <div ref={ref} aria-hidden data-effect={season ?? undefined} className={styles.background}>
        <div className={styles.light} />
        {season === 'summer' && (
          <SafeLoad>
            <DotGrid key={version} {...dotColors[theme]} />
          </SafeLoad>
        )}
        {season && <SeasonSky season={season} place="hero" />}
      </div>
      {/* The dots rest until the pointer moves, so only what falls needs a pause button. */}
      <SeasonToggle className={styles.backgroundToggle} />
    </>
  );
}
