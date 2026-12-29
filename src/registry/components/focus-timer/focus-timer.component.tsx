import { PauseIcon } from '@phosphor-icons/react/dist/csr/Pause';
import { PlayIcon } from '@phosphor-icons/react/dist/csr/Play';
import { SkipForwardIcon } from '@phosphor-icons/react/dist/csr/SkipForward';
import { AnimatePresence, motion } from 'motion/react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { clockText, Widget } from '@/registry/core/widget';
import { useFocusTimer } from './focus-timer.hook';
import { focusTimerStyles as styles } from './focus-timer.styles';
import type { FocusTimerProps } from './focus-timer.types';

export function FocusTimer({
  label,
  minutes,
  onDone,
  tone = 'ink',
  className,
  ...props
}: FocusTimerProps) {
  const { running, seconds, toggle, skip } = useFocusTimer(minutes, onDone);
  const Icon = running ? PauseIcon : PlayIcon;
  return (
    <Widget
      {...props}
      tone={tone}
      shape="pill"
      aria-label={`${label} timer`}
      className={cn(styles.root, className)}
    >
      <button
        type="button"
        aria-label={running ? 'Pause' : 'Start'}
        onClick={toggle}
        className={cn(styles.button, styles.main)}
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={String(running)}
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.3, opacity: 0 }}
            className={styles.icon}
          >
            <Icon aria-hidden weight="fill" className="size-6" />
          </motion.span>
        </AnimatePresence>
      </button>
      <button type="button" aria-label="Skip" onClick={skip} className={styles.button}>
        <SkipForwardIcon aria-hidden weight="fill" className="size-5.5" />
      </button>
      <p className={styles.words}>
        {label}
        <RollingNumber value={seconds} format={clockText} className={styles.time} />
      </p>
    </Widget>
  );
}
