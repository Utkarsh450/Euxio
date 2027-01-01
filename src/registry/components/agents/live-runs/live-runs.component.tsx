import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, useState } from 'react';
import { AgentFace } from '@/registry/core/agent-status';
import { instant, spring } from '@/registry/core/motion';
import { PixelMark } from '@/registry/core/pixel-mark';
import { cn } from '@/registry/core/utils';
import { clockText, filters, isOver, isStuck, summaryOf, type RunFilter } from './live-runs.list';
import { Pulse } from './live-runs.pulse';
import { liveRunsStyles as styles } from './live-runs.styles';
import type { LiveRunsProps } from './live-runs.types';

const folded = { height: 0, opacity: 0 };
const activityWords = {
  queued: 'Queued',
  thinking: 'Thinking',
  searching: 'Searching',
  writing: 'Writing',
  waiting: 'Needs you',
  done: 'Done',
  failed: 'Failed',
} as const;

/** Every run at a glance: who works, for how long, and whether anything still happens. */
export function LiveRuns({
  title = 'Live runs',
  runs,
  onOpen,
  className,
  ...props
}: LiveRunsProps) {
  const id = useId();
  const transition = (useReducedMotion() ?? false) ? instant : spring;
  const [filter, setFilter] = useState<RunFilter>('all');
  const fits = filters.find(({ value }) => value === filter)?.fits ?? (() => true);
  const shown = runs.filter(fits);

  return (
    <section {...props} aria-labelledby={id} className={cn(styles.root, className)}>
      <div className={styles.head}>
        <div>
          <p id={id} className={styles.title}>
            {title}
          </p>
          <p aria-live="polite" className={styles.summary}>
            {summaryOf(runs)}
          </p>
        </div>
        <fieldset aria-label="Show" className={styles.filters}>
          {filters.map(({ value, label, fits: belongs }) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === filter}
              onClick={() => setFilter(value)}
              className={styles.filter}
            >
              {value === filter && (
                <motion.span layoutId={id} transition={transition} className={styles.chosen} />
              )}
              <span className="relative">{label}</span>{' '}
              <span className={styles.count}>{runs.filter(belongs).length}</span>
            </button>
          ))}
        </fieldset>
      </div>
      <ul aria-labelledby={id}>
        <AnimatePresence initial={false}>
          {shown.map((run) => {
            const over = isOver(run);
            const stuck = isStuck(run);
            const waits = run.activity === 'waiting';
            const tone = stuck ? 'stuck' : waits ? 'waiting' : over ? 'over' : 'live';
            return (
              <motion.li
                key={run.id}
                initial={folded}
                animate={{ height: 'auto', opacity: 1 }}
                exit={folded}
                transition={transition}
                className={styles.row}
              >
                <button type="button" onClick={() => onOpen(run.id)} className={styles.run}>
                  <PixelMark activity={run.activity} className="size-5" />
                  <span className="sr-only">{activityWords[run.activity]}:</span>{' '}
                  <span className={styles.words}>
                    <span data-over={over ? '' : undefined} className={styles.name}>
                      {run.title}
                    </span>{' '}
                    <span
                      className={cn(
                        styles.note,
                        waits && styles.asks,
                        (stuck || run.activity === 'failed') && styles.stuck,
                      )}
                    >
                      {stuck ? 'Nothing has happened for a while' : run.note}
                    </span>
                  </span>{' '}
                  <Pulse values={run.pulse} tone={tone} />
                  <AgentFace agent={run.agent} className="size-6" />
                  <span className="sr-only">{run.agent.name},</span>{' '}
                  <span className={styles.time}>{clockText(run.seconds)}</span>
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {shown.length === 0 && (
        <p className={styles.empty}>
          {filter === 'waiting' ? 'Nobody waits for you.' : 'No runs yet.'}
        </p>
      )}
    </section>
  );
}
