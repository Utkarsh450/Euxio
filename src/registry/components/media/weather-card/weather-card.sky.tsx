import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { Falling } from './weather-card.falling';
import { skies, weatherCardStyles as styles } from './weather-card.styles';
import type { Sky } from './weather-card.types';

const names: readonly Sky[] = ['sun', 'cloud', 'rain', 'snow', 'storm'];

const drift = (duration: number) =>
  ({ duration, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' }) as const;
/** Two soft pulses, then a long pause. */
const flash = { opacity: [0, 0, 0.75, 0.15, 0.5, 0, 0] };
const flashTimes = { duration: 6, times: [0, 0.3, 0.32, 0.36, 0.4, 0.48, 1], repeat: Infinity };

/** All skies lie on top of each other, so any one can fade into any other at any moment. */
export function SkyView({ sky }: { sky: Sky }) {
  const cloudy = sky !== 'sun';
  const still = useReducedMotion();
  return (
    <div aria-hidden data-sky={sky} className={styles.sky}>
      {names.map((name) => (
        <div
          key={name}
          className={cn(styles.layer, skies[name], name === sky ? 'opacity-100' : 'opacity-0')}
        />
      ))}
      <div className={cn(styles.sun, cloudy && styles.sunDown)}>
        <div className={styles.glow} />
        <div className={styles.disc} />
      </div>
      <div className={cn(styles.clouds, !cloudy && styles.cloudsAway)}>
        <motion.div
          {...(!still && { animate: { x: [-14, 18] }, transition: drift(9) })}
          className={styles.cloudOne}
        />
        <motion.div
          {...(!still && { animate: { x: [16, -20] }, transition: drift(13) })}
          className={styles.cloudTwo}
        />
      </div>
      <Falling sky={sky} />
      {sky === 'storm' && !still && (
        <motion.div animate={flash} transition={flashTimes} className={styles.flash} />
      )}
    </div>
  );
}
