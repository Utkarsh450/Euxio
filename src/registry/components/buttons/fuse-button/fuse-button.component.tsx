import { Check, LoaderCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useRef } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { duration, ease } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { createFuse } from './fuse-button.engine';
import { useFuse } from './fuse-button.hook';
import { fuseButtonStyles as styles } from './fuse-button.styles';
import type { FuseButtonProps } from './fuse-button.types';

/** For what should never happen by accident. You have to mean it for as long as the fuse burns. */
export function FuseButton({
  onConfirm,
  label = 'Hold to confirm',
  holdLabel = 'Keep holding',
  pendingLabel = 'Working',
  successLabel = 'Done',
  holdFor = 1800,
  tone = 'danger',
  resetAfter,
  disabled = false,
  className,
  ...props
}: FuseButtonProps) {
  const fuse = useFuse({ onConfirm, holdFor, resetAfter, disabled });
  const { status, error, burnt, isLit, isReady } = fuse;
  const isDone = status === 'pending' || status === 'success';
  const settings = useMemo(() => ({ burnt, isLit, isDone }), [burnt, isLit, isDone]);
  const { host, canvas } = useCanvasEngine(createFuse, settings);
  /** A press by a hand or a key. Any other click comes from a screen reader, which cannot hold. */
  const pressed = useRef(false);
  const word = {
    idle: isLit ? holdLabel : label,
    error: isLit ? holdLabel : label,
    pending: pendingLabel,
    success: successLabel,
  }[status];

  return (
    <div className={cn(styles.root, className)}>
      <button
        {...props}
        type="button"
        disabled={disabled}
        aria-disabled={!isReady}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          pressed.current = true;
          fuse.light();
        }}
        onPointerUp={fuse.putOut}
        onPointerLeave={fuse.putOut}
        onPointerCancel={fuse.putOut}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (event.key !== ' ' && event.key !== 'Enter') return;
          event.preventDefault();
          if (!event.repeat) fuse.light();
        }}
        onKeyUp={(event) => {
          if (event.key === ' ') event.preventDefault();
          fuse.putOut();
        }}
        onBlur={fuse.putOut}
        onClick={() => {
          if (pressed.current) pressed.current = false;
          else if (isLit) fuse.putOut();
          else fuse.light();
        }}
        className={cn(
          styles.button,
          isLit && styles.lit,
          isDone && styles[tone],
          !isReady && !disabled && styles.busy,
        )}
      >
        <span aria-hidden className={styles.heat} />
        <span aria-hidden className={styles.light} />
        <span className={styles.words}>
          <AnimatePresence initial={false}>
            <motion.span
              key={word}
              initial={{ opacity: 0, y: 7, filter: 'blur(3px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -7, filter: 'blur(3px)' }}
              transition={{ duration: duration.feedback, ease: ease.arrive }}
              className={styles.word}
            >
              {status === 'success' && <Check aria-hidden />}
              {status === 'pending' && (
                <LoaderCircle aria-hidden className="motion-safe:animate-spin" />
              )}
              {word}
            </motion.span>
          </AnimatePresence>
        </span>
      </button>
      <div ref={host} className={styles.fire}>
        <CanvasLayer canvas={canvas} className={styles.canvas} />
      </div>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <output className="sr-only">{isDone ? word : ''}</output>
    </div>
  );
}
