import { Pause, Play } from 'lucide-react';
import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import { instant, springy } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { useRecord } from './music-card.hook';
import { musicCardStyles as styles } from './music-card.styles';
import { clampTime, formatTime } from './music-card.turn';
import type { MusicCardProps } from './music-card.types';

/** How far the sleeve and the record move apart. */
const APART = 50;

export function MusicCard({
  title,
  artist,
  cover,
  playing,
  onPlayingChange,
  time: wantedTime,
  duration,
  onTimeChange,
  className,
  ...props
}: MusicCardProps) {
  const time = clampTime(wantedTime, duration);
  const { rotate, handlers } = useRecord({ playing, time, duration, onTimeChange });
  const reducedMotion = useReducedMotion();
  const Icon = playing ? Pause : Play;

  return (
    <MotionConfig transition={reducedMotion ? instant : springy}>
      <section {...props} aria-label={`${title}, ${artist}`} className={cn(styles.root, className)}>
        <span aria-hidden className={styles.light}>
          {cover}
        </span>
        {/* Turning the record is an extra. The bar below does the same with the keyboard. */}
        <div aria-hidden className={styles.stage}>
          <motion.div
            data-disc=""
            initial={false}
            animate={{ x: playing ? APART : 0 }}
            className={cn(styles.disc, playing && styles.out)}
            {...handlers}
          >
            <motion.div data-record="" style={{ rotate }} className={styles.record}>
              {cover}
            </motion.div>
            <span className={styles.grooves} />
            <span className={styles.shine} />
            <span className={styles.hub} />
          </motion.div>
          <motion.div
            data-sleeve=""
            initial={false}
            animate={{ x: playing ? -APART : 0 }}
            className={styles.sleeve}
          >
            {cover}
          </motion.div>
        </div>
        <div className={styles.row}>
          <div className="min-w-0">
            <p className={styles.title}>{title}</p>
            <p className={styles.artist}>{artist}</p>
          </div>
          <button
            type="button"
            aria-label={`${playing ? 'Pause' : 'Play'} ${title}`}
            onClick={() => onPlayingChange(!playing)}
            className={styles.play}
          >
            <Icon aria-hidden className={styles.icon} />
          </button>
        </div>
        <div className={styles.bar}>
          <span aria-hidden className={styles.track}>
            <span
              className={cn(styles.filled, 'block')}
              style={{ transform: `scaleX(${duration > 0 ? time / duration : 0})` }}
            />
          </span>
          <input
            type="range"
            aria-label={`Position in ${title}`}
            aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
            min={0}
            max={duration}
            value={Math.round(time)}
            onChange={(event) => onTimeChange(event.target.valueAsNumber)}
            className={styles.range}
          />
        </div>
        <div aria-hidden className={styles.times}>
          <span>{formatTime(time)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </section>
    </MotionConfig>
  );
}
