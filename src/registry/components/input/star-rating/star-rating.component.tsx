import { AnimatePresence, motion, useReducedMotion, useTransform } from 'motion/react';
import { useId } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { useStarRating } from './star-rating.hook';
import { clipFor, nameOf } from './star-rating.math';
import { Stars } from './star-rating.stars';
import { starRatingStyles as styles } from './star-rating.styles';
import type { StarRatingProps } from './star-rating.types';

const defaultWords = ['Not for me', 'Could be better', 'It is okay', 'Really good', 'Love it'];

export function StarRating({
  label,
  value,
  onValueChange,
  words = defaultWords,
  placeholder = 'Slide or tap to rate',
  className,
  ...props
}: StarRatingProps) {
  const id = useId();
  const count = words.length;
  const { shown, filled, choose, handlers } = useStarRating({ value, count, onValueChange });
  const clipPath = useTransform(filled, (now) => clipFor(now, count));
  const reducedMotion = useReducedMotion();
  const word = shown === null ? undefined : words[shown - 1];

  return (
    <fieldset {...props} className={cn(styles.root, className)}>
      <legend className={styles.label}>{label}</legend>
      <div data-stars="" className={styles.bar}>
        <Stars count={count} />
        <motion.span aria-hidden data-fill="" style={{ clipPath }} className={styles.fill}>
          <Stars count={count} filled={filled} />
        </motion.span>
        <span className={styles.inputs}>
          {words.map((name, index) => (
            <input
              key={name}
              type="radio"
              name={id}
              aria-label={nameOf(index + 1, name)}
              checked={value === index + 1}
              onChange={() => choose(index + 1)}
              className={styles.input}
              {...handlers}
            />
          ))}
        </span>
      </div>
      {/* The stars say the same words to screen readers. */}
      <span aria-hidden className={styles.word}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={word ?? ''}
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            transition={reducedMotion ? instant : spring}
            className={word ? undefined : styles.placeholder}
          >
            {word ?? placeholder}
          </motion.span>
        </AnimatePresence>
      </span>
    </fieldset>
  );
}
