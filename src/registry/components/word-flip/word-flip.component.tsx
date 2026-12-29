import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { letterDelay } from './word-flip.cycle';
import { useFittingWidth, useWordCycle } from './word-flip.hook';
import { wordFlipStyles as styles } from './word-flip.styles';
import type { WordFlipProps } from './word-flip.types';

/** One changing word inside a sentence. It waits while you point at it, so you can read it. */
export function WordFlip({
  words,
  every = 2.2,
  paused = false,
  className,
  onPointerEnter,
  onPointerLeave,
  ...props
}: WordFlipProps) {
  const [held, setHeld] = useState(false);
  const still = useReducedMotion() ?? false;
  const index = useWordCycle(words.length, every, paused || held || still);
  const word = words[index] ?? '';
  const letters = Array.from(word);
  const { width, sizer } = useFittingWidth();

  return (
    <span
      {...props}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        setHeld(true);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setHeld(false);
      }}
      className={cn(styles.root, className)}
    >
      {/* All words at once, so nobody has to wait for the last one. */}
      <span className="sr-only">{words.join(', ')}</span>
      <motion.span aria-hidden style={{ width }} className={styles.window}>
        <span ref={sizer} className={styles.sizer}>
          {word}
        </span>
        <AnimatePresence initial={false}>
          <motion.span
            key={word}
            exit={{ opacity: 0, y: '-70%' }}
            transition={spring}
            className={styles.word}
          >
            {letters.map((letter, place) => (
              <motion.span
                // oxlint-disable-next-line react/no-array-index-key -- a place in the word, not an item
                key={place}
                initial={{ opacity: 0, y: '70%' }}
                animate={{ opacity: 1, y: '0%' }}
                transition={{ ...spring, delay: letterDelay(place, letters.length) }}
                className={styles.letter}
              >
                {letter}
              </motion.span>
            ))}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </span>
  );
}
