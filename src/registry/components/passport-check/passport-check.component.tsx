import { useReducedMotion, AnimatePresence, motion } from 'motion/react';
import { useId, useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { playSound } from '@/registry/core/sound';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { Book, footMotion } from './passport-check.book';
import { passportCheckStyles as styles } from './passport-check.styles';
import type { PassportCheckProps } from './passport-check.types';

/** Checks who somebody is, step by step. The passport opens for it, and is sealed at the end. */
export function PassportCheck({
  person,
  steps,
  onVerify,
  onContinue,
  continueLabel = 'Open your account',
  cover,
  className,
  style,
  ...props
}: PassportCheckProps) {
  const titleId = useId();
  const still = useReducedMotion() ?? false;
  const [done, setDone] = useState(0);
  const { status, error, run } = useAsyncAction();
  const step = steps[done];
  const checking = status === 'pending';
  const verified = !step;
  const title = verified
    ? 'You’re verified'
    : checking
      ? 'Checking your details'
      : 'Verify your identity';

  async function verify() {
    if (!step || checking) return;
    playSound('whoosh');
    const { ok } = await run((signal) => onVerify(step.id, { signal }));
    if (!ok) return;
    playSound(done + 1 === steps.length ? 'success' : 'tick');
    setDone(done + 1);
  }

  return (
    <section
      {...props}
      aria-labelledby={titleId}
      style={cover ? Object.assign({ '--cover': cover }, style) : style}
      className={cn(styles.root, className)}
    >
      <Book
        person={person}
        open={!verified && (checking || done > 0 || status === 'error')}
        reading={checking}
        sealed={verified}
        still={still}
      />
      <h3 id={titleId} className={cn(styles.title, 'mt-4')}>
        <TextSwap id={title}>{title}</TextSwap>
      </h3>
      <p aria-live="polite" className={styles.progress}>
        <span>{`${person.givenNames} ${person.surname}`}</span>
        <span>{`${done} of ${steps.length} verified`}</span>
      </p>
      <div className={styles.foot}>
        <AnimatePresence mode="popLayout" initial={false}>
          {step ? (
            <motion.div key="step" {...footMotion(still)} className={styles.step}>
              {/* Only the words change. The button stays, and so does the focus on it. */}
              <span className="relative min-w-0 grow">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={step.id} {...footMotion(still)} className="block">
                    <span className={styles.stepLabel}>{step.label}</span>
                    {step.note && <span className={styles.stepNote}>{step.note}</span>}
                  </motion.span>
                </AnimatePresence>
              </span>
              <button
                type="button"
                aria-disabled={checking}
                aria-label={`${error ? 'Try again' : 'Start'}: ${step.label}`}
                onClick={() => void verify()}
                className={styles.start}
              >
                {checking ? 'Checking' : error ? 'Try again' : 'Start'}
              </button>
            </motion.div>
          ) : (
            <motion.div key="done" {...footMotion(still)}>
              <button
                // oxlint-disable-next-line jsx-a11y/no-autofocus -- it follows the button people just pressed
                autoFocus
                type="button"
                onClick={onContinue}
                className={styles.go}
              >
                {continueLabel}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </section>
  );
}
