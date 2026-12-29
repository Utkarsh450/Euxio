import { ChevronRight } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/registry/core/utils';
import { contextMenuStyles as styles } from './context-menu.styles';
import { ContextSubmenu } from './context-menu.submenu';
import type { ContextMenuItem } from './context-menu.types';

interface RowProps {
  item: ContextMenuItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onActive: (row: HTMLElement) => void;
  onRun: (item: ContextMenuItem) => void;
  /** The rows of the submenu. */
  submenu: ReactNode;
}

/** Long enough to pass over a row without opening it. */
const hoverDelay = 110;

export function ContextMenuRow({ item, open, onOpenChange, onActive, onRun, submenu }: RowProps) {
  const row = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Opened with the keyboard, so the focus goes in. */
  const [enter, setEnter] = useState(false);
  useEffect(() => () => clearTimeout(timer.current), []);

  function openSubmenu(byKeyboard: boolean) {
    clearTimeout(timer.current);
    setEnter(byKeyboard);
    onOpenChange(true);
  }

  function handleKey(event: KeyboardEvent) {
    if (!item.items || !['ArrowRight', 'Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    openSubmenu(true);
  }

  return (
    <div role="none" className={cn(styles.slot, item.separated && styles.separated)}>
      <button
        ref={row}
        type="button"
        role="menuitem"
        tabIndex={-1}
        aria-disabled={item.disabled}
        aria-haspopup={item.items && 'menu'}
        aria-expanded={item.items && open}
        onFocus={(event) => onActive(event.currentTarget)}
        onPointerMove={(event) => {
          if (event.pointerType !== 'mouse') return;
          // Coming back from outside, the row still has the focus but no highlight.
          if (document.activeElement === event.currentTarget) onActive(event.currentTarget);
          else event.currentTarget.focus({ preventScroll: true });
        }}
        onPointerEnter={(event) => {
          if (event.pointerType !== 'mouse' || !item.items || item.disabled) return;
          timer.current = setTimeout(() => openSubmenu(false), hoverDelay);
        }}
        onPointerLeave={() => clearTimeout(timer.current)}
        onKeyDown={item.disabled ? undefined : handleKey}
        onClick={() => {
          if (item.disabled) return;
          if (item.items) openSubmenu(false);
          else onRun(item);
        }}
        className={cn(styles.row, item.danger && styles.danger)}
      >
        <span aria-hidden className={styles.icon}>
          {item.icon}
        </span>
        <span className={styles.label}>{item.label}</span>
        {item.shortcut && (
          <span aria-hidden className={styles.shortcut}>
            {item.shortcut}
          </span>
        )}
        {item.items && <ChevronRight aria-hidden className={styles.more} />}
      </button>
      <AnimatePresence>
        {item.items && open && (
          <ContextSubmenu row={row} enter={enter}>
            {submenu}
          </ContextSubmenu>
        )}
      </AnimatePresence>
    </div>
  );
}
