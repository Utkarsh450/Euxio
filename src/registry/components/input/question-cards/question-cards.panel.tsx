import { Check } from 'lucide-react';
import { motion, useIsPresent, useReducedMotion } from 'motion/react';
import type { Ref } from 'react';
import { cn } from '@/registry/core/utils';
import { questionCardsStyles as styles } from './question-cards.styles';
import type { Question } from './question-cards.types';

interface PanelProps {
  ref?: Ref<HTMLFieldSetElement>;
  question: Question;
  chosen: readonly string[];
  disabled: boolean;
  direction: number;
  onChoose: (optionId: string) => void;
}

const slide = {
  enter: (direction: number) => ({ x: `${direction * 60}%`, opacity: 0 }),
  rest: { x: '0%', opacity: 1 },
  leave: (direction: number) => ({ x: `${direction * -60}%`, opacity: 0 }),
};
const fade = { enter: { opacity: 0 }, rest: { opacity: 1 }, leave: { opacity: 0 } };

/** One question. While it slides away it cannot be used anymore. */
export function QuestionPanel({
  ref,
  question,
  chosen,
  disabled,
  direction,
  onChoose,
}: PanelProps) {
  const present = useIsPresent();
  const reducedMotion = useReducedMotion();
  return (
    <motion.fieldset
      ref={ref}
      data-question={question.id}
      inert={!present}
      disabled={disabled}
      custom={direction}
      variants={reducedMotion ? fade : slide}
      initial="enter"
      animate="rest"
      exit="leave"
      className={styles.panel}
    >
      <legend className={styles.title}>{question.title}</legend>
      <p className={styles.help}>{question.multiple ? 'Choose all that fit' : 'Choose one'}</p>
      {question.options.map(({ id, label, hint }, index) => {
        const isChosen = chosen.includes(id);
        return (
          <label key={id} className={styles.option}>
            <input
              type={question.multiple ? 'checkbox' : 'radio'}
              name={question.id}
              checked={isChosen}
              onChange={() => onChoose(id)}
              className="sr-only"
            />
            <span className={styles.words}>
              <span className={styles.optionLabel}>{label}</span>
              {hint && <span className={styles.hint}>{hint}</span>}
            </span>
            <span aria-hidden className={cn(styles.key, question.multiple && styles.square)}>
              {index + 1}
              <motion.span
                initial={false}
                animate={{ scale: isChosen ? 1 : 0 }}
                className={cn(styles.tick, question.multiple && styles.square)}
              >
                <Check className="size-3.5" strokeWidth={3} />
              </motion.span>
            </span>
          </label>
        );
      })}
    </motion.fieldset>
  );
}
