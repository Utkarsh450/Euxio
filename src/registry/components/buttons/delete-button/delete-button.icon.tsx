import { Check, Undo2 } from 'lucide-react';
import { motion, type MotionValue } from 'motion/react';
import { instant, spring, springy } from '@/registry/core/motion';
import type { DeletePhase } from './delete-button.state';
import { deleteButtonStyles as styles } from './delete-button.styles';

interface DeleteIconProps {
  phase: DeletePhase;
  /** What is left of the time to undo, from 1 to 0. */
  left: MotionValue<number>;
  still: boolean;
}

const show = (visible: boolean) => ({ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.5 });

/** The bin. It becomes a countdown, and then a check. */
export function DeleteIcon({ phase, left, still }: DeleteIconProps) {
  const eating = phase === 'eating';
  const soft = still ? instant : spring;
  const lively = still ? instant : springy;

  return (
    <span aria-hidden className={styles.icon}>
      <motion.span
        initial={false}
        animate={show(phase === 'idle' || eating)}
        transition={soft}
        className={styles.face}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={styles.bin}
        >
          <motion.g
            data-lid=""
            initial={false}
            animate={{ rotate: eating ? -38 : 0, y: eating ? -2 : 0 }}
            transition={lively}
            style={{ transformBox: 'view-box', transformOrigin: '4px 6px' }}
          >
            <path d="M4 6H20M9 6V4.5A1.5 1.5 0 0 1 10.5 3H13.5A1.5 1.5 0 0 1 15 4.5V6" />
          </motion.g>
          <motion.path
            d="M6 9.5L6.8 19.2A2 2 0 0 0 8.8 21H15.2A2 2 0 0 0 17.2 19.2L18 9.5"
            initial={false}
            animate={eating && !still ? { scaleX: [1, 1.12, 1] } : { scaleX: 1 }}
            transition={eating && !still ? { duration: 0.22, repeat: Infinity, delay: 0.25 } : soft}
            style={{ transformBox: 'view-box', transformOrigin: '12px 21px' }}
          />
        </svg>
      </motion.span>
      <motion.span
        initial={false}
        animate={show(phase === 'undo')}
        transition={soft}
        className={styles.face}
      >
        <svg viewBox="0 0 32 32" fill="none" strokeWidth="2.5" className={styles.ring}>
          <circle cx="16" cy="16" r="13" className={styles.ringTrack} />
          <motion.circle
            cx="16"
            cy="16"
            r="13"
            style={{ pathLength: left }}
            className={styles.ringLeft}
          />
        </svg>
        <Undo2 className={styles.undoIcon} />
      </motion.span>
      <motion.span
        initial={false}
        animate={show(phase === 'gone')}
        transition={soft}
        className={styles.face}
      >
        <Check />
      </motion.span>
    </span>
  );
}
