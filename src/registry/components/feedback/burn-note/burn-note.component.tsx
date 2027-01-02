import { Check, Undo2 } from 'lucide-react';
import { motion, useTransform } from 'motion/react';
import { useMemo, useRef } from 'react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { cleanOf, createFire } from './burn-note.engine';
import { useBurning } from './burn-note.hook';
import { burnNoteStyles as styles } from './burn-note.styles';
import type { BurnNoteProps } from './burn-note.types';

const inSeconds = (seconds: number) => `${seconds} s`;

/** You have as long as it burns. The fire shows the time that is left better than any number. */
export function BurnNote({
  children,
  duration = 8,
  onUndo,
  onGone,
  undoLabel = 'Undo',
  savedLabel = 'Saved',
  className,
  ...props
}: BurnNoteProps) {
  const host = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const note = useBurning(duration, onUndo, onGone);
  const { burnt, state, left, isWaiting, setIsWaiting } = note;
  const settings = useMemo(
    () => ({ burnt, isBurning: state === 'burns', isWaiting }),
    [burnt, state, isWaiting],
  );
  useStage(host, createFire, settings);
  // What the fire has taken is cut off under it.
  const clipPath = useTransform(burnt, (now) => {
    const width = paper.current?.offsetWidth ?? 0;
    const gone = Math.max(0, width - cleanOf(width, now));
    return now <= 0 ? 'none' : `inset(0 ${gone}px 0 0 round 20px 0 0 20px)`;
  });
  const isSaved = state === 'saved';
  return (
    <div
      {...props}
      inert={state === 'gone'}
      onPointerEnter={() => setIsWaiting(true)}
      onPointerLeave={() => setIsWaiting(false)}
      onFocus={() => setIsWaiting(true)}
      onBlur={() => setIsWaiting(false)}
      className={cn(styles.root, className)}
    >
      <motion.div
        ref={paper}
        style={{ clipPath }}
        className={cn(styles.paper, state === 'gone' && styles.gone)}
      >
        <button
          type="button"
          aria-disabled={isSaved}
          onClick={() => note.undo()}
          className={cn(styles.undo, isSaved && styles.saved)}
        >
          {isSaved ? <Check aria-hidden /> : <Undo2 aria-hidden />}
          {isSaved ? savedLabel : undoLabel}
        </button>
        <output className={styles.words}>{children}</output>
        {!isSaved && <RollingNumber value={left} format={inSeconds} className={styles.left} />}
      </motion.div>
      <div ref={host} aria-hidden className={styles.fire} />
    </div>
  );
}
