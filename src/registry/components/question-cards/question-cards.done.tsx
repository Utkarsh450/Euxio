import { Check } from 'lucide-react';
import { motion } from 'motion/react';
import { questionCardsStyles as styles } from './question-cards.styles';
import type { Answers, Question } from './question-cards.types';

interface DoneProps {
  text: string;
  questions: readonly Question[];
  answers: Answers;
  onRestart: () => void;
}

export function QuestionsDone({ text, questions, answers, onRestart }: DoneProps) {
  return (
    <motion.div
      key="done"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      className={styles.done}
    >
      <span aria-hidden className={styles.doneIcon}>
        <Check className="size-6" strokeWidth={2.5} />
      </span>
      <p className={styles.doneText}>{text}</p>
      <dl className={styles.summary}>
        {questions.map(({ id, title, options }) => (
          <div key={id}>
            <dt className={styles.hint}>{title}</dt>
            <dd className={styles.answer}>
              {options
                .filter((option) => answers[id]?.includes(option.id))
                .map(({ label }) => label)
                .join(', ')}
            </dd>
          </div>
        ))}
      </dl>
      <button type="button" onClick={onRestart} className={styles.back}>
        Start again
      </button>
    </motion.div>
  );
}
