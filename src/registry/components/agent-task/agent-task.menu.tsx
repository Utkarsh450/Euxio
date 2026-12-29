import { Ellipsis } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { arrowIndex } from '@/registry/core/arrow-keys';
import { useDismiss } from '@/registry/core/dismiss';
import { cn } from '@/registry/core/utils';
import { agentTaskStyles as styles } from './agent-task.styles';
import type { TaskAction } from './agent-task.types';

interface TaskMenuProps {
  title: string;
  actions: readonly TaskAction[];
}

export function TaskMenu({ title, actions }: TaskMenuProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const items = () => [...(menu.current?.querySelectorAll('button') ?? [])];

  useDismiss(open, root, (reason) => {
    setOpen(false);
    if (reason === 'escape') button.current?.focus();
  });
  useEffect(() => {
    if (open) menu.current?.querySelector('button')?.focus();
  }, [open]);

  function move(event: KeyboardEvent) {
    if (event.key === 'Tab') setOpen(false);
    const all = items();
    const now = all.findIndex((item) => item === document.activeElement);
    const next = arrowIndex(event.key, now, all.length);
    if (next === undefined) return;
    event.preventDefault();
    all[next]?.focus();
  }

  return (
    <div ref={root} className={styles.menu}>
      <button
        ref={button}
        type="button"
        aria-label={`Actions for ${title}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={styles.menuButton}
      >
        <Ellipsis aria-hidden className="size-4" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menu}
            role="menu"
            tabIndex={-1}
            aria-label={`Actions for ${title}`}
            onKeyDown={move}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96, pointerEvents: 'none' }}
            className={styles.popup}
          >
            {actions.map(({ id, label, danger, onSelect }) => (
              <button
                key={id}
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() => {
                  setOpen(false);
                  button.current?.focus();
                  onSelect();
                }}
                className={cn(styles.item, danger && styles.danger)}
              >
                {label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
