import { motion } from 'motion/react';
import { springy } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { clockText, Widget } from '@/registry/core/widget';
import { cellOf, cells } from './recorder-pill.logic';
import { recorderPillStyles as styles } from './recorder-pill.styles';
import type { RecorderPillProps } from './recorder-pill.types';

const row = Array.from({ length: cells }, (_, index) => index);

/** The dot in the button turns into a square while it records. */
export function RecorderPill({
  title,
  recording,
  seconds,
  levels,
  onRecordingChange,
  tone = 'ink',
  className,
  ...props
}: RecorderPillProps) {
  return (
    <Widget
      {...props}
      tone={tone}
      shape="pill"
      aria-label={`Recorder, ${title}`}
      className={cn(styles.root, className)}
    >
      <div className={styles.words}>
        <p className={styles.time}>
          <span aria-hidden className={cn(styles.dot, recording && styles.live)} />
          {clockText(seconds)}
        </p>
        <p className={styles.title}>{title}</p>
      </div>
      <div aria-hidden className={styles.meter}>
        {(['left', 'right'] as const).map((side, index) => (
          <div key={side} data-level={side} className={styles.row}>
            {row.map((cell) => {
              const { kind, on } = cellOf(cell, recording ? (levels[index] ?? 0) : 0);
              return (
                <span key={cell} className={cn(styles.cell, styles[kind], !on && styles.off)} />
              );
            })}
          </div>
        ))}
      </div>
      <button
        type="button"
        aria-label={recording ? 'Stop recording' : 'Record'}
        onClick={() => onRecordingChange(!recording)}
        className={styles.button}
      >
        <motion.span
          aria-hidden
          initial={false}
          animate={
            recording
              ? { width: 20, height: 20, borderRadius: 5 }
              : { width: 38, height: 38, borderRadius: 19 }
          }
          transition={springy}
          className={styles.shape}
        />
      </button>
    </Widget>
  );
}
