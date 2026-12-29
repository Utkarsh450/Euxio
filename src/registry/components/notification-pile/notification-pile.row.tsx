import { X } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { flickDirection, placeOf } from './notification-pile.places';
import { notificationPileStyles as styles } from './notification-pile.styles';
import type { PileItem } from './notification-pile.types';

interface PileRowProps {
  item: PileItem;
  index: number;
  open: boolean;
  /** Direction: 1 flies to the right, -1 to the left. */
  onDismiss: (direction: 1 | -1, withButton: boolean) => void;
}

const leaving = {
  gone: (direction: number) => ({
    x: direction * 420,
    opacity: 0,
    pointerEvents: 'none' as const,
  }),
};

export function PileRow({ item, index, open, onDismiss }: PileRowProps) {
  /** Under the pile nothing can be reached. */
  const reachable = open || index === 0;
  return (
    <motion.li
      data-row={item.id}
      inert={!reachable}
      variants={leaving}
      initial={{ ...placeOf(index, open), y: -24, opacity: 0 }}
      animate={{ x: 0, ...placeOf(index, open) }}
      exit="gone"
      style={{ zIndex: -index }}
      drag={reachable ? 'x' : false}
      dragSnapToOrigin
      dragMomentum={false}
      onDragEnd={(_, { offset, velocity }) => {
        const direction = flickDirection(offset.x, velocity.x);
        if (direction !== 0) onDismiss(direction, false);
      }}
      className={cn(styles.row, reachable && styles.movable)}
    >
      {item.icon && (
        <span aria-hidden className={styles.icon}>
          {item.icon}
        </span>
      )}
      <span className={styles.text}>
        <span className={styles.title}>{item.title}</span>
        {item.text && <span className={styles.detail}>{item.text}</span>}
      </span>
      {item.time && <span className={styles.time}>{item.time}</span>}
      <button
        type="button"
        data-dismiss={item.id}
        aria-label={`Dismiss ${item.title}`}
        onClick={() => onDismiss(1, true)}
        className={styles.dismiss}
      >
        <X aria-hidden className="size-4" />
      </button>
    </motion.li>
  );
}
