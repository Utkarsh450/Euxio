import { useId } from 'react';
import { cn } from '@/registry/core/utils';
import { BroadcastIcon } from '@phosphor-icons/react/dist/csr/Broadcast';
import { motion } from 'motion/react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { compact, linePath, Widget } from '@/registry/core/widget';
import { changeOf, signed } from './live-stream.logic';
import { liveStreamStyles as styles } from './live-stream.styles';
import type { LiveStreamProps } from './live-stream.types';

const format = (value: number) => value.toLocaleString('en-US');

export function LiveStream({
  title,
  history,
  peak,
  tone = 'ink',
  className,
  ...props
}: LiveStreamProps) {
  const { now, gained, percent } = changeOf(history);
  const shade = useId();
  const line = linePath(history);
  const height = Number(line.split(',').at(-1) ?? 50);
  return (
    <Widget {...props} tone={tone} aria-label={title} className={cn(styles.root, className)}>
      <div className={styles.head}>
        <span aria-hidden className={styles.icon}>
          <BroadcastIcon weight="bold" className="size-6" />
        </span>
        <div className={styles.words}>
          <p className={styles.live}>Live</p>
          <p className={styles.title}>{title}</p>
        </div>
        <p className={styles.peak}>
          <span className={styles.quiet}>Peak</span>
          <span className={styles.peakValue}>{compact(peak)}</span>
        </p>
      </div>
      <p className={styles.numbers}>
        <RollingNumber value={now} format={format} className={styles.now} />
        <span className={styles.watching}>watching</span>
        <span className={styles.change}>
          {signed(gained)} this hour
          <br />
          <span aria-hidden>{gained < 0 ? '▼' : '▲'}</span> {Math.abs(percent).toFixed(1)}%
        </span>
      </p>
      <div aria-hidden className={styles.chart}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={styles.svg}>
          <defs>
            <linearGradient id={shade} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity="0.55" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <line
            x1="0"
            x2="100"
            y1="45"
            y2="45"
            vectorEffect="non-scaling-stroke"
            className={styles.middle}
          />
          <motion.path
            initial={false}
            animate={{ d: `${line} L100,100 L0,100 Z` }}
            fill={`url(#${shade})`}
            className={styles.area}
          />
          <motion.path
            initial={false}
            animate={{ d: line }}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
            className={styles.line}
          />
        </svg>
        <motion.span
          data-point=""
          initial={false}
          animate={{ top: `${height}%` }}
          className={styles.point}
        />
      </div>
    </Widget>
  );
}
