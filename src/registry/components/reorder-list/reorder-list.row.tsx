import { GripVertical } from 'lucide-react';
import { Reorder, useDragControls, useReducedMotion } from 'motion/react';
import type { KeyboardEvent } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { reorderListStyles as styles } from './reorder-list.styles';
import type { ReorderItem } from './reorder-list.types';

interface ReorderRowProps {
  item: ReorderItem;
  place: number;
  helpId: string;
  onGrab: () => void;
  onDrop: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
}

const REST = '0 0 0 0 rgb(0 0 0 / 0), 0 0 0 0 rgb(0 0 0 / 0)';
const LIFTED = '0 14px 30px -8px rgb(0 0 0 / 0.28), 0 3px 8px 0 rgb(0 0 0 / 0.12)';

export function ReorderRow({ item, place, helpId, onGrab, onDrop, onKeyDown }: ReorderRowProps) {
  const controls = useDragControls();
  const still = useReducedMotion() ?? false;

  return (
    <Reorder.Item
      value={item.id}
      // Only the handle drags, so a finger on the text still scrolls the page.
      dragListener={false}
      dragControls={controls}
      dragElastic={0.12}
      initial={false}
      animate={{ boxShadow: REST, scale: 1 }}
      whileDrag={{ boxShadow: LIFTED, scale: still ? 1 : 1.03 }}
      transition={still ? instant : spring}
      dragTransition={still ? { power: 0, timeConstant: 0 } : {}}
      onDragStart={onGrab}
      onDragEnd={onDrop}
      className={styles.row}
    >
      {item.media && (
        <span aria-hidden className={styles.media}>
          {item.media}
        </span>
      )}
      <span className={styles.text}>
        <span className={styles.label}>{item.label}</span>
        {item.detail && <span className={styles.detail}>{item.detail}</span>}
      </span>
      <button
        type="button"
        aria-label={`Move ${item.label}, place ${place}`}
        aria-describedby={helpId}
        onPointerDown={(event) => {
          if (event.button === 0) controls.start(event);
        }}
        onKeyDown={onKeyDown}
        className={styles.handle}
      >
        <GripVertical aria-hidden className={styles.icon} />
      </button>
    </Reorder.Item>
  );
}
