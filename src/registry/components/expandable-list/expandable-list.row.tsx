import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { expandableListStyles as styles } from './expandable-list.styles';
import type { ExpandableItem } from './expandable-list.types';

const SMALL = 48;
const LARGE = 104;

interface ExpandableRowProps {
  item: ExpandableItem;
  open: boolean;
  onToggle: () => void;
}

export function ExpandableRow({ item, open, onToggle }: ExpandableRowProps) {
  const id = useId();
  const transition = useReducedMotion() ? instant : spring;
  const size = open ? LARGE : SMALL;

  return (
    <li data-open={open || undefined} className={styles.item}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={onToggle}
        className={styles.button}
      >
        {item.picture && (
          // Real sizes and not a scaled copy, so the picture is never squashed on the way.
          <motion.span
            initial={false}
            animate={{ width: size, height: size }}
            transition={transition}
            className={styles.picture}
          >
            {item.picture}
          </motion.span>
        )}
        <span className={styles.text}>
          <span className={styles.title}>{item.title}</span>
          {item.subtitle && <span className={styles.subtitle}>{item.subtitle}</span>}
        </span>
        <ChevronDown aria-hidden className={styles.arrow} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={transition}
          >
            <div className={styles.details}>{item.details}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
