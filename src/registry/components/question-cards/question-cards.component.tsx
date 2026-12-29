import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { QuestionsDone } from './question-cards.done';
import { useHeight, useQuestions } from './question-cards.hook';
import { QuestionPanel } from './question-cards.panel';
import { questionCardsStyles as styles } from './question-cards.styles';
import type { QuestionCardsProps } from './question-cards.types';

export function QuestionCards({
  label,
  questions,
  onAnswer,
  submitLabel = 'Send answers',
  doneText = 'Thank you',
  className,
  ...props
}: QuestionCardsProps) {
  const it = useQuestions({ questions, onAnswer });
  const { height, measure } = useHeight();
  const reducedMotion = useReducedMotion();
  const done = it.status === 'success';

  return (
    <MotionConfig transition={reducedMotion ? instant : spring}>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- number keys bubble up from the buttons and answers */}
      <form
        {...props}
        aria-label={label}
        aria-busy={it.status === 'pending'}
        onSubmit={(event) => {
          event.preventDefault();
          it.next();
        }}
        onKeyDown={(event) => {
          if (event.metaKey || event.ctrlKey || event.altKey) return;
          if (it.chooseByKey(event.key)) event.preventDefault();
        }}
        className={cn(styles.root, className)}
      >
        <motion.div
          data-window=""
          initial={false}
          animate={{ height: height ?? 'auto' }}
          className={styles.window}
        >
          <div ref={measure} className={styles.content}>
            <AnimatePresence initial={false} mode="popLayout" custom={it.direction}>
              {done && (
                <QuestionsDone
                  key="done"
                  text={doneText}
                  questions={questions}
                  answers={it.answers}
                  onRestart={it.restart}
                />
              )}
              {!done && it.question && (
                <QuestionPanel
                  key={it.question.id}
                  question={it.question}
                  chosen={it.answers[it.question.id] ?? []}
                  disabled={it.locked}
                  direction={it.direction}
                  onChoose={it.choose}
                />
              )}
            </AnimatePresence>
          </div>
        </motion.div>
        {it.error && (
          <p role="alert" className={styles.error}>
            {it.error}
          </p>
        )}
        {!done && (
          <div className={styles.foot}>
            <fieldset aria-label="Questions" className={styles.steps}>
              {questions.map(({ id }, index) => (
                <button
                  key={id}
                  type="button"
                  aria-label={`Question ${index + 1}`}
                  aria-current={index === it.index ? 'step' : undefined}
                  disabled={it.locked || !it.canOpen(index)}
                  onClick={() => it.goTo(index)}
                  className={styles.step}
                >
                  <span className={styles.dot} />
                </button>
              ))}
            </fieldset>
            {it.index > 0 && (
              <button
                type="button"
                disabled={it.locked}
                onClick={() => it.goTo(it.index - 1)}
                className={styles.back}
              >
                Back
              </button>
            )}
            {/* Not disabled while it waits for an answer, so the keyboard does not lose its place. */}
            <button type="submit" aria-disabled={!it.ready || it.locked} className={styles.next}>
              {it.status === 'pending' && 'Sending'}
              {it.status === 'error' && 'Try again'}
              {it.status === 'idle' && (it.isLast ? submitLabel : 'Next')}
            </button>
          </div>
        )}
        <output className="sr-only">
          {done
            ? doneText
            : `Question ${it.index + 1} of ${questions.length}: ${it.question?.title}`}
        </output>
      </form>
    </MotionConfig>
  );
}
