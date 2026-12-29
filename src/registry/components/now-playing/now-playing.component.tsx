import { FastForwardIcon } from '@phosphor-icons/react/dist/csr/FastForward';
import { PauseIcon } from '@phosphor-icons/react/dist/csr/Pause';
import { PlayIcon } from '@phosphor-icons/react/dist/csr/Play';
import { RewindIcon } from '@phosphor-icons/react/dist/csr/Rewind';
import { motion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { clockText, Widget } from '@/registry/core/widget';
import { danceOf, partOf } from './now-playing.logic';
import { nowPlayingStyles as styles } from './now-playing.styles';
import type { NowPlayingProps } from './now-playing.types';

const bars = [0, 1, 2, 3, 4];

export function NowPlaying({
  title,
  artist,
  art,
  duration,
  position,
  playing,
  onPlayingChange,
  onPositionChange,
  onPrevious,
  onNext,
  tone = 'ink',
  className,
  ...props
}: NowPlayingProps) {
  const Icon = playing ? PauseIcon : PlayIcon;
  return (
    <Widget
      {...props}
      tone={tone}
      aria-label={`${title} by ${artist}`}
      className={cn(styles.root, className)}
    >
      <div className={styles.head}>
        <img
          src={art}
          loading="lazy"
          alt=""
          width={64}
          height={64}
          style={{ animationPlayState: playing ? 'running' : 'paused' }}
          className={styles.disc}
        />
        <div className={styles.words}>
          <p className={styles.title}>{title}</p>
          <p className={styles.quiet}>{artist}</p>
        </div>
        <span aria-hidden className={styles.bars}>
          {bars.map((bar) => (
            <motion.span
              key={bar}
              initial={false}
              animate={playing ? danceOf(bar) : { scaleY: 0.2 }}
              className={styles.bar}
            />
          ))}
        </span>
      </div>
      <div className={styles.line}>
        <span className={styles.clock}>{clockText(position)}</span>
        <span className={styles.track}>
          <span aria-hidden className={styles.rail}>
            <span
              data-fill=""
              style={{ transform: `scaleX(${partOf(position, duration)})` }}
              className={cn(styles.fill, 'block')}
            />
          </span>
          <input
            type="range"
            aria-label="Position"
            aria-valuetext={`${clockText(position)} of ${clockText(duration)}`}
            min={0}
            max={duration}
            value={Math.floor(position)}
            onChange={(event) => onPositionChange(event.target.valueAsNumber)}
            className={styles.slider}
          />
        </span>
        <span className={styles.clock}>-{clockText(duration - position)}</span>
      </div>
      <div className={styles.buttons}>
        <button type="button" aria-label="Previous" onClick={onPrevious} className={styles.button}>
          <RewindIcon aria-hidden weight="fill" className="size-8" />
        </button>
        <button
          type="button"
          aria-label={playing ? 'Pause' : 'Play'}
          onClick={() => onPlayingChange(!playing)}
          className={styles.button}
        >
          <Icon aria-hidden weight="fill" className="size-10" />
        </button>
        <button type="button" aria-label="Next" onClick={onNext} className={styles.button}>
          <FastForwardIcon aria-hidden weight="fill" className="size-8" />
        </button>
      </div>
    </Widget>
  );
}
