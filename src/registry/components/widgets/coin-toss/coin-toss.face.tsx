import { AnimatePresence, motion } from 'motion/react';
import type { CSSProperties } from 'react';
import { springy } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { coinTossStyles as styles } from './coin-toss.styles';
import type { TossPerson } from './coin-toss.types';

interface FaceProps {
  person: TossPerson;
  mood: 'waits' | 'chews' | 'happy';
  /** What they have got so far. */
  got: string | null;
  label: string;
  isBusy: boolean;
  onPress: () => void;
}

const skinOf = (color: string): CSSProperties & Record<'--skin', string> => ({ '--skin': color });

/** Someone who would like the coin. The engine moves the eyes and the mouth. */
export function TossFace({ person, mood, got, label, isBusy, onPress }: FaceProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={isBusy}
      onClick={onPress}
      className={styles.person}
    >
      <span aria-hidden data-face={person.id} style={skinOf(person.color)} className={styles.face}>
        <span className={styles.eyes}>
          {[0, 1].map((eye) => (
            <span key={eye} className={styles.eye}>
              <span className={styles.pupil} />
            </span>
          ))}
        </span>
        <span className={cn(styles.cheek, 'left-[8%]')} />
        <span className={cn(styles.cheek, 'right-[8%]')} />
        {mood === 'happy' ? (
          <span className={styles.happy} />
        ) : (
          <span className={cn(mood === 'chews' && styles.chews, 'absolute inset-0')}>
            <span className={styles.smile} />
            <span className={styles.mouth}>
              <span className={styles.tongue} />
            </span>
          </span>
        )}
      </span>
      <AnimatePresence>
        {got && (
          <motion.span
            key={got}
            aria-hidden
            initial={{ opacity: 0, scale: 0.3, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={springy}
            className={styles.got}
          >
            +{got}
          </motion.span>
        )}
      </AnimatePresence>
      <span className={styles.name}>{person.name}</span>
    </button>
  );
}
