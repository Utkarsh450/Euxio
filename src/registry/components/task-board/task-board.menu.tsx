import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, type KeyboardEvent } from 'react';
import { arrowIndex } from '@/registry/core/arrow-keys';
import { instant, spring } from '@/registry/core/motion';
import type { MoveOption, Spot } from './task-board.moves';
import { taskBoardStyles as styles } from './task-board.styles';

interface MoveMenuProps {
  id: string;
  label: string;
  options: readonly MoveOption[];
  onMove: (to: Spot) => void;
}

/** Everything dragging can do, as a list of buttons. */
export function MoveMenu({ id, label, options, onMove }: MoveMenuProps) {
  const menu = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    menu.current?.querySelector('button')?.focus({ preventScroll: true });
  }, []);

  function moveFocus(event: KeyboardEvent, now: number) {
    const next = arrowIndex(event.key, now, options.length);
    if (next === undefined) return;
    event.preventDefault();
    menu.current?.querySelectorAll('button')[next]?.focus();
  }

  return (
    <motion.div
      ref={menu}
      id={id}
      role="menu"
      aria-label={label}
      initial={{ opacity: 0, scale: 0.94, y: -6 }}
      animate={{ opacity: 1, scale: 1, y: 0, pointerEvents: 'auto' }}
      exit={{ opacity: 0, scale: 0.96, y: -4, pointerEvents: 'none' }}
      transition={reducedMotion ? instant : spring}
      className={styles.menu}
    >
      {options.map((option, index) => (
        <button
          key={option.label}
          type="button"
          role="menuitem"
          tabIndex={-1}
          onKeyDown={(event) => moveFocus(event, index)}
          onClick={() => onMove(option.to)}
          className={styles.option}
        >
          {option.label}
        </button>
      ))}
    </motion.div>
  );
}
