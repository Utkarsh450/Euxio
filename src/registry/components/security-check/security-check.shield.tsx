import { motion } from 'motion/react';
import { instant, spring, springy } from '@/registry/core/motion';
import { piecesOf } from './security-check.pieces';
import { securityCheckStyles as styles } from './security-check.styles';

const OUTLINE = 'M40 5 L70 15 V42 C70 66 57 81 40 89 C23 81 10 66 10 42 V15 Z';

interface ShieldProps {
  count: number;
  solved: number;
  still: boolean;
}

/** One piece of the outline for every issue. When all are there, they join and the shield fills. */
export function Shield({ count, solved, still }: ShieldProps) {
  const whole = solved >= count;
  const soft = still ? instant : { ...spring, visualDuration: 0.5 };
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 80 94"
      initial={false}
      animate={{ scale: whole && !still ? [1, 1.08, 1] : 1 }}
      transition={still ? instant : { duration: 0.45, delay: whole ? 0.25 : 0 }}
      className={styles.shield}
    >
      <motion.path
        d={OUTLINE}
        initial={false}
        animate={{ opacity: whole ? 1 : 0 }}
        transition={still ? instant : { duration: 0.35, delay: whole ? 0.25 : 0 }}
        style={{ fill: 'var(--shield)' }}
      />
      {piecesOf(count, whole).map(({ start, long }, index) => (
        <g key={start.toFixed(4)} strokeWidth="7" strokeLinecap="butt" strokeLinejoin="round">
          <path
            d={OUTLINE}
            pathLength={1}
            strokeDasharray={`${long} 2`}
            strokeDashoffset={-start}
            className={styles.track}
          />
          <motion.path
            d={OUTLINE}
            pathLength={1}
            strokeDashoffset={-start}
            initial={false}
            animate={{ strokeDasharray: index < solved ? `${long} 2` : '0 2' }}
            transition={soft}
            className={styles.piece}
          />
        </g>
      ))}
      <motion.path
        d="M27 46 L37 56 L54 36"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: whole ? 1 : 0, opacity: whole ? 1 : 0 }}
        transition={still ? instant : { ...springy, delay: whole ? 0.4 : 0 }}
        className={styles.check}
      />
    </motion.svg>
  );
}
