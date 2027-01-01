import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { useEffect, useId, useRef, useState } from 'react';
import { duration, instant } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { BoardCard, CardText } from './task-board.card';
import { useBoardDrag } from './task-board.hook';
import {
  cardOf,
  moveCard,
  movesFor,
  moveText,
  sameSpot,
  spotOf,
  type Spot,
} from './task-board.moves';
import { taskBoardStyles as styles } from './task-board.styles';
import type { TaskBoardProps } from './task-board.types';

/** Columns of cards. Drag a card, or use its handle as a menu. */
export function TaskBoard({
  label,
  columns,
  onColumnsChange,
  emptyText = 'Nothing here',
  className,
  ...props
}: TaskBoardProps) {
  const root = useRef<HTMLDivElement>(null);
  const groupId = useId();
  const [message, setMessage] = useState('');
  /** The card that was moved from its menu. It gets the focus back in its new place. */
  const refocus = useRef<{ id: string; to: Spot } | null>(null);
  const reducedMotion = useReducedMotion();

  function commit(id: string, to: Spot) {
    const next = moveCard(columns, id, to);
    onColumnsChange(next);
    setMessage(moveText(next, id));
  }
  const { x, y, drag, start, wasDragged } = useBoardDrag(root, columns, commit);
  const shown = drag ? moveCard(columns, drag.id, drag.to) : columns;
  const lifted = drag && cardOf(columns, drag.id);

  useEffect(() => {
    const wanted = refocus.current;
    // The new order may arrive later, for example after saving.
    if (!wanted || !sameSpot(spotOf(columns, wanted.id), wanted.to)) return;
    refocus.current = null;
    Array.from(root.current?.querySelectorAll<HTMLElement>('[data-handle]') ?? [])
      .find((handle) => handle.dataset['handle'] === wanted.id)
      ?.focus({ preventScroll: true });
  });

  return (
    <LayoutGroup id={groupId}>
      <div
        {...props}
        ref={root}
        role="group"
        aria-label={label}
        className={cn(styles.root, className)}
      >
        {shown.map((column) => (
          <section
            key={column.id}
            aria-label={column.title}
            className={cn(
              styles.column,
              drag?.held && drag.to.columnId === column.id && styles.columnOver,
            )}
          >
            <div className={styles.header}>
              <span className={styles.title}>{column.title}</span>
              <span className={styles.count}>{column.cards.length}</span>
            </div>
            <ul data-column={column.id} className={styles.list}>
              {column.cards.length === 0 && <li className={styles.empty}>{emptyText}</li>}
              {column.cards.map((card) => (
                <BoardCard
                  key={card.id}
                  card={card}
                  lifted={drag?.id === card.id}
                  options={movesFor(columns, card.id)}
                  onGrab={(event, element) => start(event, element, card.id)}
                  wasDragged={wasDragged}
                  onMove={(to) => {
                    refocus.current = { id: card.id, to };
                    commit(card.id, to);
                  }}
                />
              ))}
            </ul>
          </section>
        ))}
        {drag && lifted && (
          <motion.div aria-hidden style={{ x, y, width: drag.width }} className={styles.copy}>
            <motion.div
              initial={{ rotate: 0, scale: 1 }}
              animate={drag.held ? { rotate: 2, scale: 1.03 } : { rotate: 0, scale: 1 }}
              transition={reducedMotion ? instant : { duration: duration.feedback }}
              className={cn(styles.card, styles.copyCard)}
            >
              <CardText card={lifted} />
              <span className={styles.handle} />
            </motion.div>
          </motion.div>
        )}
        <span aria-live="polite" className="sr-only">
          {message}
        </span>
      </div>
    </LayoutGroup>
  );
}
