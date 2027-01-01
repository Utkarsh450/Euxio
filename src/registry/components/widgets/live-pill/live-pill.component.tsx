import { AnimatePresence, motion } from 'motion/react';
import { accentOf, Widget, WidgetRing } from '@/registry/core/widget';
import { percentOf } from './live-pill.logic';
import { livePillStyles as styles } from './live-pill.styles';
import type { LivePillProps } from './live-pill.types';

/** One thing that is happening now. When it changes, the new words push the old ones up. */
export function LivePill({
  icon,
  label,
  title,
  accent,
  value,
  progress,
  tone = 'ink',
  ...props
}: LivePillProps) {
  const color = accentOf(accent);
  return (
    <Widget {...props} tone={tone} shape="pill">
      <span aria-hidden style={{ color }} className={styles.icon}>
        <AnimatePresence initial={false}>
          <motion.span
            key={label}
            initial={{ y: 30 }}
            animate={{ y: 0 }}
            exit={{ y: -30 }}
            className="*:size-6"
          >
            {icon}
          </motion.span>
        </AnimatePresence>
      </span>
      <div className={styles.words}>
        <AnimatePresence initial={false}>
          <motion.div
            key={`${label}${title}`}
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            className={styles.text}
          >
            <p className={styles.label}>{label}</p>
            <p className={styles.title}>{title}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      {progress === undefined ? (
        <span style={{ color }} className={styles.value}>
          {value}
        </span>
      ) : (
        <WidgetRing value={progress} accent={accent}>
          <span className={styles.percent}>{percentOf(progress)}%</span>
        </WidgetRing>
      )}
    </Widget>
  );
}
