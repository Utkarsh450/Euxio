import { CheckCheck, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
import { useEffect, useId, useRef, useState } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { heightOf, neighborOf } from './notification-pile.places';
import { PileRow } from './notification-pile.row';
import { notificationPileStyles as styles } from './notification-pile.styles';
import type { NotificationPileProps } from './notification-pile.types';
import { playSound } from '@/registry/core/sound';

export function NotificationPile({
  items,
  onDismiss,
  label = 'Notifications',
  defaultOpen = false,
  emptyText = 'You are all caught up',
  className,
  ...props
}: NotificationPileProps) {
  const id = useId();
  const [wantsOpen, setOpen] = useState(defaultOpen);
  const [direction, setDirection] = useState(1);
  const root = useRef<HTMLDivElement>(null);
  /** Who gets the focus once the dismissed message is gone. */
  const focusNext = useRef<string | null>(null);
  const reducedMotion = useReducedMotion();
  const several = items.length > 1;
  const open = wantsOpen && several;

  useEffect(() => {
    const next = focusNext.current;
    if (next === null || (next && items.every((item) => item.id !== next))) return;
    focusNext.current = null;
    const all = root.current?.querySelectorAll<HTMLElement>('[data-dismiss], [data-empty]') ?? [];
    [...all].find(({ dataset }) => (dataset['dismiss'] ?? '') === next)?.focus();
  }, [items]);

  return (
    <MotionConfig transition={reducedMotion ? instant : spring}>
      <div {...props} ref={root} className={cn(styles.root, className)}>
        <motion.div
          initial={false}
          animate={{ height: heightOf(items.length, open) }}
          className={styles.list}
        >
          <ul id={id} aria-label={label} className="isolate">
            <AnimatePresence initial={false} custom={reducedMotion ? 0 : direction}>
              {items.map((item, index) => (
                <PileRow
                  key={item.id}
                  item={item}
                  index={index}
                  open={open}
                  onDismiss={(to, withButton) => {
                    setDirection(to);
                    if (withButton) focusNext.current = neighborOf(items, index)?.id ?? '';
                    playSound('remove');
                    onDismiss(item.id);
                  }}
                />
              ))}
            </AnimatePresence>
          </ul>
          {items.length === 0 && (
            <motion.p
              data-empty=""
              tabIndex={-1}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={styles.empty}
            >
              <CheckCheck aria-hidden className="size-4" />
              {emptyText}
            </motion.p>
          )}
        </motion.div>
        <div className={styles.footer}>
          {several && (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={id}
              onClick={() => setOpen(!open)}
              className={styles.more}
            >
              {open ? 'Show less' : `Show all ${items.length}`}
              <ChevronDown aria-hidden className={cn(styles.arrow, open && styles.turned)} />
            </button>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}
