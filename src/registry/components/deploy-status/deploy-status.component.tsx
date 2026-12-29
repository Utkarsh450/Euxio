import { RocketLaunchIcon } from '@phosphor-icons/react/dist/csr/RocketLaunch';
import { Check, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { Widget } from '@/registry/core/widget';
import { summaryOf } from './deploy-status.logic';
import { deployStatusStyles as styles } from './deploy-status.styles';
import type { DeployStatusProps } from './deploy-status.types';

const words = { waiting: 'Waiting', running: 'Running', done: 'Done', failed: 'Failed' } as const;

export function DeployStatus({
  version,
  target,
  steps,
  tone = 'ink',
  className,
  ...props
}: DeployStatusProps) {
  const summary = summaryOf(steps);
  return (
    <Widget
      {...props}
      tone={tone}
      aria-label={`${target} ${version}`}
      className={cn(styles.root, className)}
    >
      <div className={styles.head}>
        <div>
          <p className={styles.target}>{target}</p>
          <p className={styles.version}>
            {version}
            <span className={styles.summary}>{summary}</span>
          </p>
        </div>
        <motion.span
          aria-hidden
          data-rocket=""
          initial={false}
          animate={summary === 'live' ? { x: 14, y: -14, scale: 1.2 } : { x: 0, y: 0, scale: 1 }}
          className={styles.rocket}
        >
          <RocketLaunchIcon weight="fill" className="size-8" />
        </motion.span>
      </div>
      <ol className={styles.steps}>
        {steps.map(({ id, label, state, seconds }) => (
          <li key={id} className={styles.step}>
            <span className={styles.name}>{label}</span>
            <span className={styles.icon}>
              <AnimatePresence initial={false}>
                <motion.span
                  key={state}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute size-5"
                >
                  <span className={cn(styles.mark, styles[state])}>
                    {state === 'done' && (
                      <Check aria-hidden className={styles.tick} strokeWidth={4} />
                    )}
                    {state === 'failed' && (
                      <X aria-hidden className={styles.tick} strokeWidth={4} />
                    )}
                  </span>
                </motion.span>
              </AnimatePresence>
              <span className="sr-only">{words[state]}</span>
            </span>
            <span className={styles.time}>{seconds === undefined ? '–' : `${seconds}s`}</span>
          </li>
        ))}
      </ol>
    </Widget>
  );
}
