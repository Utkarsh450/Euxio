import { useId, useState } from 'react';
import { SeasonCap } from '@/modules/marketing/seasons';
import { questions } from './faq.content';
import { faqStyles as styles } from './faq.styles';
import { toggleQuestion } from './faq.toggle';

export function Faq() {
  const id = useId();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="questions" aria-labelledby={`${id}-title`} className={styles.root}>
      <h2 id={`${id}-title`} className={styles.title}>
        Questions, answered
      </h2>
      <div className={styles.card}>
        <SeasonCap />
        <div className={styles.list}>
          {questions.map(({ question, answer }, index) => {
            const isOpen = open === index;
            return (
              <div key={question}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${id}-${index}`}
                    onClick={() => setOpen(toggleQuestion(open, index))}
                    className={styles.trigger}
                  >
                    {question}
                    <svg viewBox="0 0 12 12" aria-hidden className={styles.caret}>
                      <path d="M1.5 3.5h9L6 9z" fill="currentColor" />
                    </svg>
                  </button>
                </h3>
                <div
                  id={`${id}-${index}`}
                  data-open={isOpen ? '' : undefined}
                  inert={!isOpen}
                  className={styles.panel}
                >
                  <div className={styles.clip}>
                    <p className={styles.answer}>{answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
