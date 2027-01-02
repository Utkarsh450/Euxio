import { Check, LoaderCircle } from 'lucide-react';
import { useEffect, useEffectEvent, useMemo, useRef } from 'react';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createGuard } from './guard-button.engine';
import { GuardFigure } from './guard-button.figure';
import { useGuard } from './guard-button.hook';
import { guardButtonStyles as styles } from './guard-button.styles';
import type { GuardButtonProps } from './guard-button.types';

/** For what cannot be undone. Somebody small is against it, and you have to push him out of the way. */
export function GuardButton({
  onConfirm,
  label = 'Delete',
  pendingLabel = 'Deleting',
  successLabel = 'Deleted',
  holdFor = 1700,
  resetAfter,
  disabled = false,
  className,
  ...props
}: GuardButtonProps) {
  const host = useRef<HTMLSpanElement>(null);
  const guard = useGuard({ onConfirm, holdFor, resetAfter, disabled });
  const { status, error, isPushed, isReady } = guard;
  const isBeaten = status === 'pending' || status === 'success';
  const beat = useEffectEvent(() => void guard.beat());
  const beaten = useRef<() => void>(() => undefined);
  useEffect(() => {
    beaten.current = () => beat();
  }, []);
  const settings = useMemo(
    () => ({ isPushed, isBeaten, holdFor, onBeaten: () => beaten.current() }),
    [isPushed, isBeaten, holdFor],
  );
  useStage(host, createGuard, settings);
  /** A press by a hand or a key. Any other click comes from a screen reader, which cannot hold. */
  const pressed = useRef(false);

  return (
    <div className={cn(styles.root, className)}>
      <button
        {...props}
        type="button"
        disabled={disabled}
        aria-label={
          isBeaten ? (status === 'pending' ? pendingLabel : successLabel) : `Hold: ${label}`
        }
        aria-disabled={!isReady}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          pressed.current = true;
          guard.push();
        }}
        onPointerUp={guard.letGo}
        onPointerLeave={guard.letGo}
        onPointerCancel={guard.letGo}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (event.key !== ' ' && event.key !== 'Enter') return;
          event.preventDefault();
          if (!event.repeat) guard.push();
        }}
        onKeyUp={(event) => {
          if (event.key === ' ') event.preventDefault();
          guard.letGo();
        }}
        onBlur={guard.letGo}
        onClick={() => {
          if (pressed.current) pressed.current = false;
          else if (isPushed) guard.letGo();
          else guard.push();
        }}
        className={cn(styles.button, !isReady && !disabled && styles.busy)}
      >
        <span
          ref={host}
          aria-hidden
          className="absolute inset-0 flex items-center justify-center rounded-[inherit] pl-10"
        >
          <span className={styles.track}>
            <span className={styles.red} />
          </span>
          <span className={cn(styles.word, isBeaten && 'invisible')}>
            <span>
              {Array.from(label).map((letter, i) => (
                // oxlint-disable-next-line react/no-array-index-key -- Letters have no other name.
                <span key={i} data-letter className={styles.letter}>
                  {letter}
                </span>
              ))}
            </span>
          </span>
          <GuardFigure />
        </span>
        {/* Keeps the button as wide as its words. */}
        <span aria-hidden className="invisible whitespace-nowrap">
          {label}
        </span>
        {isBeaten && (
          <span aria-hidden className={styles.result}>
            {status === 'pending' ? (
              <LoaderCircle className="motion-safe:animate-spin" />
            ) : (
              <Check strokeWidth={2.6} />
            )}
            {status === 'pending' ? pendingLabel : successLabel}
          </span>
        )}
      </button>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <output className="sr-only">
        {isBeaten ? (status === 'pending' ? pendingLabel : successLabel) : ''}
      </output>
    </div>
  );
}
