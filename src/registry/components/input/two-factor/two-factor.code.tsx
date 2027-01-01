import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState, type Ref } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { DIGITS } from './two-factor.layout';
import { twoFactorStyles as styles } from './two-factor.styles';

interface CodeProps {
  ref: Ref<HTMLInputElement>;
  code: string;
  shown: boolean;
  wrong: boolean;
  checking: boolean;
  describedBy: string;
  onType: (text: string) => void;
}

/** Six boxes to look at, and one field to type in, so paste and autofill just work. */
export function Code({ ref, code, shown, wrong, checking, describedBy, onType }: CodeProps) {
  const still = useReducedMotion() ?? false;
  const [came, setCame] = useState(shown);
  // They fade in when the squares arrive, but leave at once.
  const waits = shown && !came && !still;
  return (
    <div
      inert={!shown}
      onTransitionEnd={() => setCame(shown)}
      style={{ transitionDelay: waits ? '620ms' : '0ms' }}
      className={cn(styles.boxes, !shown && 'opacity-0')}
    >
      <input
        ref={ref}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label="6-digit code"
        aria-describedby={describedBy}
        aria-invalid={wrong}
        readOnly={checking}
        value={code}
        onChange={({ target }) => onType(target.value)}
        onSelect={({ currentTarget }) => {
          // The boxes can not show a cursor in the middle, so it stays at the end.
          const { value, selectionStart, selectionEnd } = currentTarget;
          if (selectionStart === selectionEnd && selectionEnd !== value.length) {
            currentTarget.setSelectionRange(value.length, value.length);
          }
        }}
        className={styles.input}
      />
      <div aria-hidden className={styles.digits}>
        {Array.from({ length: DIGITS }, (_, index) => (
          <span key={index} className={cn(styles.box, wrong && styles.wrongBox)}>
            <AnimatePresence initial={false} mode="popLayout">
              {code[index] !== undefined && (
                <motion.span
                  key={code[index]}
                  initial={{ y: -20, opacity: 0, filter: 'blur(4px)' }}
                  animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                  exit={{ y: 14, opacity: 0 }}
                  transition={still ? instant : spring}
                >
                  {code[index]}
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        ))}
      </div>
    </div>
  );
}
