import { Check } from 'lucide-react';
import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react';
import { useId, useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { instant, shake, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { toCode } from './one-time-code.digits';
import { oneTimeCodeStyles as styles } from './one-time-code.styles';
import type { OneTimeCodeProps } from './one-time-code.types';
import { playSound } from '@/registry/core/sound';

/** Looks like separate boxes but is one field, so paste, autofill and backspace just work. */
export function OneTimeCode({
  onComplete,
  label = 'One-time code',
  successLabel = 'Verified',
  length = 6,
  disabled = false,
  className,
  ...props
}: OneTimeCodeProps) {
  const [code, setCode] = useState('');
  const [focused, setFocused] = useState(false);
  const { status, error, run, reset } = useAsyncAction();
  const [boxes, animateBoxes] = useAnimate<HTMLDivElement>();
  const reducedMotion = useReducedMotion();
  const messageId = useId();
  const locked = status === 'pending' || status === 'success';

  async function change(text: string) {
    if (locked) return;
    const next = toCode(text, length);
    if (next.length > code.length) playSound('tick');
    setCode(next);
    if (next.length < length) {
      if (status === 'error' && next) reset();
      return;
    }
    const { ok } = await run((signal) => onComplete(next, { signal }));
    if (ok) playSound('success');
    if (ok || !boxes.current) return;
    setCode('');
    if (!reducedMotion) void animateBoxes(boxes.current, { x: shake.x }, shake.transition);
  }

  return (
    <div {...props} className={cn(styles.root, className)}>
      <div ref={boxes} className={cn(styles.boxes, disabled && styles.disabled)}>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label={label}
          aria-describedby={messageId}
          aria-invalid={status === 'error'}
          disabled={disabled}
          readOnly={locked}
          value={code}
          onChange={(event) => void change(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSelect={(event) => {
            // The boxes cannot show a cursor in the middle, so keep it at the end.
            const { value, selectionStart, selectionEnd } = event.currentTarget;
            if (selectionStart === selectionEnd && selectionEnd !== value.length) {
              event.currentTarget.setSelectionRange(value.length, value.length);
            }
          }}
          className={styles.input}
        />
        {Array.from({ length }, (_, index) => {
          const digit = code[index];
          const active = focused && !locked && index === Math.min(code.length, length - 1);
          return (
            <span
              key={index}
              aria-hidden
              className={cn(
                styles.box,
                status === 'error' && styles.error,
                active && styles.active,
                status === 'pending' && styles.pending,
                status === 'success' && styles.success,
              )}
              style={{ transitionDelay: status === 'success' ? `${index * 45}ms` : undefined }}
            >
              <AnimatePresence initial={false} mode="popLayout">
                {digit !== undefined && (
                  <motion.span
                    key={digit}
                    initial={{ y: 18, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 12, opacity: 0 }}
                    transition={reducedMotion ? instant : spring}
                  >
                    {digit}
                  </motion.span>
                )}
              </AnimatePresence>
              {active && digit === undefined && <span className={styles.caret} />}
            </span>
          );
        })}
      </div>
      <p
        id={messageId}
        aria-live="polite"
        className={cn(
          styles.message,
          status === 'error' && styles.errorText,
          status === 'success' && styles.successText,
        )}
      >
        {status === 'pending' && 'Checking'}
        {status === 'success' && (
          <>
            <Check aria-hidden className={styles.icon} />
            {successLabel}
          </>
        )}
        {error}
      </p>
    </div>
  );
}
