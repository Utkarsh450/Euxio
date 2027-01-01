import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import { useContentHeight } from '@/registry/core/content-height';
import { instant, spring } from '@/registry/core/motion';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { readAnswer } from './cited-answer.text';
import { citedAnswerStyles as styles } from './cited-answer.styles';
import type { CitedAnswerProps } from './cited-answer.types';

/** An answer that can be checked. A number shows its source, and a source shows its sentences. */
export function CitedAnswer({ text, sources, className, ...props }: CitedAnswerProps) {
  const paragraphs = useMemo(() => readAnswer(text, sources.length), [text, sources.length]);
  const still = useReducedMotion() ?? false;
  const { ref, height } = useContentHeight();
  const [chosen, setChosen] = useState<number | null>(null);
  const source = chosen === null ? undefined : sources[chosen - 1];
  const choose = (number: number) => setChosen(number === chosen ? null : number);

  return (
    <article {...props} className={cn(styles.root, className)}>
      <div className={styles.text}>
        {paragraphs.map((parts, paragraph) => (
          // oxlint-disable-next-line react/no-array-index-key -- a text only grows at its end
          <p key={paragraph}>
            {parts.map(({ text: words, cites }, index) => (
              // oxlint-disable-next-line react/no-array-index-key -- a text only grows at its end
              <span key={index}>
                <span
                  data-lit={chosen !== null && cites.includes(chosen) ? '' : undefined}
                  className={styles.part}
                >
                  {words}
                </span>
                {cites.map((number) => (
                  <button
                    key={number}
                    type="button"
                    aria-label={`Source ${number}, ${sources[number - 1]?.site ?? ''}`}
                    aria-pressed={number === chosen}
                    onClick={() => choose(number)}
                    className={styles.cite}
                  >
                    {number}
                  </button>
                ))}
              </span>
            ))}
          </p>
        ))}
      </div>
      {sources.length > 0 && (
        <div className={styles.panel}>
          <ul aria-label="Sources" className={styles.tabs}>
            {sources.map(({ site, title }, index) => (
              <li key={`${site} ${title}`} className="contents">
                <button
                  type="button"
                  aria-pressed={chosen === index + 1}
                  onClick={() => choose(index + 1)}
                  className={styles.tab}
                >
                  <span className={styles.number}>{index + 1}</span>{' '}
                  <span className={styles.site}>{site}</span>
                </button>
              </li>
            ))}
          </ul>
          <motion.div
            initial={false}
            animate={{ height: source ? (height ?? 'auto') : 0, opacity: source ? 1 : 0 }}
            transition={still ? instant : spring}
            inert={!source}
          >
            <div ref={ref} aria-live="polite">
              {source && (
                <div className={styles.source}>
                  <div className={styles.head}>
                    <p className={styles.title}>
                      <TextSwap id={source.title}>{source.title}</TextSwap>
                    </p>
                    {source.href && (
                      <a
                        href={source.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${source.title}`}
                        className={styles.open}
                      >
                        <ArrowUpRight aria-hidden className="size-4" />
                      </a>
                    )}
                  </div>
                  <blockquote className={styles.quote}>{source.quote}</blockquote>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </article>
  );
}
