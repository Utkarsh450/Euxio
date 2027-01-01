import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { topics } from '@/modules/library/showcase';
import { PreviewPicture } from '@/shared/ui/preview-picture';
import { PEEK_HEIGHT, type Peek } from './library-nav.peek';
import { libraryNavStyles as styles } from './library-nav.styles';

/** A picture of the component you point at. It glides from row to row. */
export function LibraryNavPeek({ peek }: { peek: Peek | null }) {
  const still = useReducedMotion();
  return (
    <AnimatePresence>
      {peek && (
        <motion.div
          aria-hidden
          data-peek=""
          initial={{ opacity: 0, x: still ? 0 : -8, y: peek.top }}
          animate={{ opacity: 1, x: 0, y: peek.top }}
          exit={{ opacity: 0, x: still ? 0 : -8 }}
          transition={{
            duration: 0.15,
            y: still ? { duration: 0 } : { type: 'spring', visualDuration: 0.25, bounce: 0 },
          }}
          style={{ height: PEEK_HEIGHT }}
          className={styles.peek}
        >
          <div className={styles.peekFrame}>
            <PreviewPicture
              key={peek.item.slug}
              slug={peek.item.slug}
              className={styles.peekPicture}
            />
          </div>
          <p className={styles.peekText}>
            <span className="truncate font-medium">{peek.item.name}</span>
            <span className={styles.peekTopic}>
              {topics.find(({ value }) => value === peek.item.topic)?.label}
            </span>
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
