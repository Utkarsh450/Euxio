import { Minus } from 'lucide-react';
import { motion } from 'motion/react';
import { ease } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { comparisonTableStyles as styles } from './comparison-table.styles';

interface ComparisonValueProps {
  value: boolean | string;
  ours: boolean;
  /** Our marks are drawn one after another, once the table is in view. */
  drawn: boolean;
  delay: number;
}

/** Yes and no have a shape and a word, so it never depends on color. */
export function ComparisonValue({ value, ours, drawn, delay }: ComparisonValueProps) {
  if (typeof value === 'string') return value;
  if (!value) {
    return (
      <span className={styles.yes}>
        <Minus aria-hidden className={cn(styles.mark, styles.no)} />
        <span className="sr-only">No</span>
      </span>
    );
  }
  return (
    <span className={cn(styles.yes, ours && styles.oursYes)}>
      <svg aria-hidden viewBox="0 0 24 24" fill="none" className={styles.mark}>
        <motion.path
          d="M5 12.5 10 17.5 19 7"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          // A line without length would still show its round ends.
          animate={ours && !drawn ? { pathLength: 0, opacity: 0 } : { pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.32, ease: ease.arrive, delay }}
        />
      </svg>
      <span className="sr-only">Yes</span>
    </span>
  );
}
