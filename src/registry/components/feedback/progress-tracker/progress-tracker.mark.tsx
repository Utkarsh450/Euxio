import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { instant, spring } from '@/registry/core/motion';
import type { StepState } from './progress-tracker.steps';
import { progressTrackerStyles as styles } from './progress-tracker.styles';

const small = { opacity: 0, scale: 0.4 };
const full = { opacity: 1, scale: 1 };

/** The sign inside the circle. The tick draws itself when a step is done. */
export function StepMark({ state, problem }: { state: StepState; problem: boolean }) {
  const transition = useReducedMotion() ? instant : spring;
  const sign = problem ? 'problem' : state === 'done' || state === 'visited' ? 'check' : 'dot';

  return (
    <AnimatePresence initial={false}>
      <motion.span
        key={sign}
        initial={small}
        animate={full}
        exit={small}
        transition={transition}
        className="absolute inset-0 flex items-center justify-center"
      >
        {sign === 'problem' && <span className={styles.bang}>!</span>}
        {sign === 'dot' && <span className={styles.dot} />}
        {sign === 'check' && (
          <svg viewBox="0 0 24 24" className={styles.check}>
            <motion.path
              d="M5 13l4.5 4.5L19 7"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={transition}
            />
          </svg>
        )}
      </motion.span>
    </AnimatePresence>
  );
}
