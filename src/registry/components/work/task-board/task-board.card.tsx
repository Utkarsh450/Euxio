import { GripVertical } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, useRef, useState, type PointerEvent } from 'react';
import { useDismiss } from '@/registry/core/dismiss';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { MoveMenu } from './task-board.menu';
import type { MoveOption, Spot } from './task-board.moves';
import { taskBoardStyles as styles } from './task-board.styles';
import type { TaskCard } from './task-board.types';

/** The words on a card, also used by the copy that follows the pointer. */
export function CardText({ card }: { card: TaskCard }) {
  return (
    <div className={styles.text}>
      <p className={styles.name}>{card.title}</p>
      {card.detail && <div className={styles.detail}>{card.detail}</div>}
    </div>
  );
}

interface BoardCardProps {
  card: TaskCard;
  /** True while a copy of this card is under the pointer. */
  lifted: boolean;
  options: readonly MoveOption[];
  onGrab: (event: PointerEvent, card: HTMLElement) => void;
  wasDragged: () => boolean;
  onMove: (to: Spot) => void;
}

export function BoardCard({ card, lifted, options, onGrab, wasDragged, onMove }: BoardCardProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLLIElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const reducedMotion = useReducedMotion();
  const label = `Move ${card.title}`;

  useDismiss(open, root, (reason) => {
    setOpen(false);
    if (reason === 'escape') handle.current?.focus();
  });

  return (
    <motion.li
      ref={root}
      layout="position"
      layoutId={card.id}
      transition={reducedMotion ? instant : spring}
      data-card={card.id}
      className={cn(styles.slot, open && styles.slotOpen)}
    >
      <div
        onPointerDown={(event) => {
          const onHandle = event.target instanceof Node && handle.current?.contains(event.target);
          // A finger on the card scrolls the page. On the handle it drags.
          if (root.current && (event.pointerType === 'mouse' || onHandle)) {
            onGrab(event, root.current);
          }
        }}
        className={cn(styles.card, lifted && styles.hole)}
      >
        <CardText card={card} />
        <button
          ref={handle}
          type="button"
          data-handle={card.id}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={(event) => {
            // The keyboard also sends a click, but without a pointer.
            if (event.detail > 0 && wasDragged()) return;
            setOpen(!open);
          }}
          className={styles.handle}
        >
          <GripVertical aria-hidden className={styles.handleIcon} />
        </button>
      </div>
      <AnimatePresence>
        {open && !lifted && (
          <MoveMenu
            id={menuId}
            label={label}
            options={options}
            onMove={(to) => {
              setOpen(false);
              onMove(to);
            }}
          />
        )}
      </AnimatePresence>
    </motion.li>
  );
}
