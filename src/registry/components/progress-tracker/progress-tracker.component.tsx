import { motion, useReducedMotion } from 'motion/react';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { StepMark } from './progress-tracker.mark';
import { canOpen, lineFill, stepNote, stepState } from './progress-tracker.steps';
import { progressTrackerStyles as styles } from './progress-tracker.styles';
import type { ProgressTrackerProps } from './progress-tracker.types';

/** Shows where someone is in a longer task, and lets them go back to finished steps. */
export function ProgressTracker({
  steps,
  current,
  reached = current,
  onStepSelect,
  label = 'Progress',
  className,
  ...props
}: ProgressTrackerProps) {
  const transition = useReducedMotion() ? instant : spring;
  const edge = `${50 / Math.max(1, steps.length)}%`;

  return (
    <nav aria-label={label} {...props} className={cn(styles.root, className)}>
      <div aria-hidden className={styles.line} style={{ insetInline: edge }}>
        <motion.div
          initial={false}
          animate={{ scaleX: lineFill(current, steps.length) }}
          transition={transition}
          className={styles.fill}
        />
      </div>
      <ol className={styles.list}>
        {steps.map((step, index) => {
          const state = stepState(index, current, reached);
          const note = stepNote(step, state);
          const content = (
            <>
              <span
                aria-hidden
                className={cn(styles.mark, styles[step.problem ? 'problem' : state])}
              >
                <StepMark state={state} problem={Boolean(step.problem)} />
              </span>
              <span
                className={cn(
                  styles.label,
                  state !== 'upcoming' && styles.labelOn,
                  step.problem && styles.labelProblem,
                )}
              >
                {step.label}
                {note && <span className="sr-only">, {note}</span>}
              </span>
            </>
          );
          return (
            <li
              key={step.id}
              aria-current={state === 'current' ? 'step' : undefined}
              className={styles.item}
            >
              {onStepSelect && canOpen(step, state) ? (
                <button
                  type="button"
                  onClick={() => onStepSelect(index)}
                  className={cn(styles.step, styles.button)}
                >
                  {content}
                </button>
              ) : (
                <div className={styles.step}>{content}</div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
