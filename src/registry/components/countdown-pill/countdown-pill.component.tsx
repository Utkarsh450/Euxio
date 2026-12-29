import { CalendarDotsIcon } from '@phosphor-icons/react/dist/csr/CalendarDots';
import { motion } from 'motion/react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { clockText, useNow, Widget } from '@/registry/core/widget';
import { stateOf } from './countdown-pill.logic';
import { countdownPillStyles as styles } from './countdown-pill.styles';
import type { CountdownPillProps } from './countdown-pill.types';

export function CountdownPill({
  title,
  startsAt,
  joinLabel = 'Join',
  onJoin,
  tone = 'ink',
  ...props
}: CountdownPillProps) {
  const { seconds, isOn, isSoon } = stateOf(startsAt, useNow());
  return (
    <Widget {...props} tone={tone} shape="pill" aria-label={title}>
      <motion.span
        aria-hidden
        initial={false}
        animate={{ rotate: isSoon ? ((seconds ?? 0) % 2 === 0 ? 9 : -9) : 0 }}
        className={styles.icon}
      >
        <CalendarDotsIcon weight="fill" className={styles.mark} />
      </motion.span>
      <div className={styles.words}>
        <p className={styles.title}>{title}</p>
        <p className={styles.line}>{isOn ? 'Started' : 'Starts in'}</p>
      </div>
      {seconds !== null && !isOn && (
        <RollingNumber
          value={seconds}
          format={clockText}
          className={cn(styles.time, isSoon && styles.soon)}
        />
      )}
      <button type="button" onClick={onJoin} className={styles.join}>
        {joinLabel}
      </button>
    </Widget>
  );
}
