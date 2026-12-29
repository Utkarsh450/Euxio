import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { SankeyBar } from './sankey-chart.bar';
import { isBarLit, isLit, layoutOf, type Active } from './sankey-chart.layout';
import { sankeyChartStyles as styles } from './sankey-chart.styles';
import type { SankeyChartProps } from './sankey-chart.types';
import { describe, shareOf } from './sankey-chart.words';

const same = (one: Active, other: Active) => one?.from === other?.from && one?.to === other?.to;

export function SankeyChart({
  label,
  sources,
  targets,
  flows,
  format = String,
  className,
  ...props
}: SankeyChartProps) {
  const [pointed, setPointed] = useState<Active>(null);
  /** Stays after a click, so it works without a mouse too. */
  const [pinned, setPinned] = useState<Active>(null);
  const reducedMotion = useReducedMotion();
  const { total, left, right, streams } = layoutOf(sources, targets, flows);
  const active = pointed ?? pinned;
  const words = describe(label, { sources, targets, streams, total }, active);
  const colorOf = new Map(sources.map((source) => [source.id, source.color]));

  const handlers = (it: NonNullable<Active>) => ({
    pinned: pinned !== null && same(pinned, it),
    onPoint: (on: boolean) => setPointed(on ? it : null),
    onPin: () => setPinned(same(pinned, it) ? null : it),
  });

  return (
    <MotionConfig transition={reducedMotion ? instant : spring}>
      <figure {...props} aria-label={label} className={cn(styles.root, className)}>
        <figcaption className={styles.caption}>{words.title}</figcaption>
        <p className={styles.headline}>{format(words.value)}</p>
        <div className={styles.chart}>
          <div className={styles.side}>
            {left.map((bar) => (
              <SankeyBar
                key={bar.id}
                bar={bar}
                side="left"
                color={colorOf.get(bar.id)}
                detail={format(bar.value)}
                lit={isBarLit(active, streams, 'from', bar.id)}
                {...handlers({ from: bar.id })}
              />
            ))}
          </div>
          <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={styles.svg}>
            {streams.map((stream) => (
              <motion.path
                key={stream.id}
                data-stream={stream.id}
                initial={false}
                animate={{ d: stream.path }}
                fill={colorOf.get(stream.from)}
                onPointerEnter={() => setPointed({ from: stream.from, to: stream.to })}
                onPointerLeave={() => setPointed(null)}
                className={cn(
                  styles.stream,
                  active && (isLit(active, stream) ? styles.lit : styles.faint),
                )}
              />
            ))}
          </svg>
          <div className={styles.side}>
            {right.map((bar) => (
              <SankeyBar
                key={bar.id}
                bar={bar}
                side="right"
                detail={shareOf(bar.value, total)}
                lit={isBarLit(active, streams, 'to', bar.id)}
                {...handlers({ to: bar.id })}
              />
            ))}
          </div>
        </div>
        <ul aria-label="All flows" className="sr-only">
          {streams.map((stream) => (
            <li key={stream.id}>
              {describe(label, { sources, targets, streams, total }, stream).title}:{' '}
              {format(stream.value)}
            </li>
          ))}
        </ul>
      </figure>
    </MotionConfig>
  );
}
