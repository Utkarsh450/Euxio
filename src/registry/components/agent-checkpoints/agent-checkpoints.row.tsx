import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useRef } from 'react';
import { Action } from '@/registry/core/agent-action';
import { instant, spring } from '@/registry/core/motion';
import { agentCheckpointsStyles as styles } from './agent-checkpoints.styles';
import type { Checkpoint } from './agent-checkpoints.types';

interface CheckpointRowProps {
  checkpoint: Checkpoint;
  place: 'before' | 'now' | 'later';
  last: boolean;
  /** Names the bright dot, so it can travel from row to row. */
  dot: string;
  asks: boolean;
  /** What going here means. */
  text: string;
  pending: boolean;
  error: string | null;
  onAsk: () => void;
  onCancel: () => void;
  onGo: () => void;
}

export function CheckpointRow({
  checkpoint,
  place,
  last,
  dot,
  asks,
  text,
  pending,
  error,
  onAsk,
  onCancel,
  onGo,
}: CheckpointRowProps) {
  const still = useReducedMotion() ?? false;
  const move = still ? instant : spring;
  const button = useRef<HTMLButtonElement>(null);
  const { label, time, added = 0, removed = 0 } = checkpoint;
  const word = place === 'later' ? 'Go forward' : 'Go back';
  return (
    <li
      data-place={place}
      aria-current={place === 'now' ? 'step' : undefined}
      className={styles.row}
    >
      {!last && <span aria-hidden className={styles.line} />}
      <span aria-hidden className={styles.spot}>
        <span className={styles.dot} />
        {place === 'now' && <motion.span layoutId={dot} transition={move} className={styles.now} />}
      </span>
      <div className="min-w-0">
        <p className={styles.label}>{label}</p>
        <p className={styles.facts}>
          <span>{time}</span>
          {added > 0 && (
            <span className={styles.added}>
              +{added}
              <span className="sr-only"> lines added</span>
            </span>
          )}
          {removed > 0 && (
            <span className={styles.removed}>
              <span aria-hidden>−</span>
              {removed}
              <span className="sr-only"> lines removed</span>
            </span>
          )}
        </p>
      </div>
      {place === 'now' ? (
        <span className={styles.here}>You are here</span>
      ) : (
        <button
          ref={button}
          type="button"
          aria-expanded={asks}
          aria-label={`${word} to ${label}`}
          onClick={asks ? onCancel : onAsk}
          className={styles.go}
        >
          {word}
        </button>
      )}
      <AnimatePresence initial={false}>
        {asks && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={move}
            className={styles.ask}
          >
            <div className={styles.askInner}>
              <p role={error ? 'alert' : undefined} className={error ? styles.error : undefined}>
                {error ?? text}
              </p>
              <div className="flex gap-1">
                <Action
                  look="quiet"
                  onClick={() => {
                    onCancel();
                    button.current?.focus();
                  }}
                >
                  Cancel
                </Action>
                <Action look="approve" busy={pending} waits={pending} onClick={onGo}>
                  {error ? 'Try again' : word}
                </Action>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
