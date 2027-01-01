import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useRef, useState } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { ToastCard } from './toast-card.component';
import { stackLayout } from './toast.layout';
import { toastStyles as styles } from './toast.styles';
import type { ToastStackProps } from './toast.types';

/** A pile of messages, newest in front. Pointing at it or tabbing into it fans it out. */
export function ToastStack({
  toasts,
  onDismiss,
  peek = 14,
  gap = 10,
  className,
  ...props
}: ToastStackProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [heights, setHeights] = useState<Readonly<Record<string, number>>>({});
  const list = useRef<HTMLOListElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const transition = useReducedMotion() ? instant : spring;
  const newestFirst = toasts.toReversed();
  const expanded = (hovered || focused) && toasts.length > 0;
  const { places, height } = stackLayout({
    heights: newestFirst.map(({ id }) => heights[id]),
    expanded,
    peek,
    gap,
  });

  const saveHeight = useCallback((id: string, next: number) => {
    setHeights((now) => (now[id] === next ? now : { ...now, [id]: next }));
  }, []);

  function dismiss(id: string) {
    // The focused button is about to go, so keep the keyboard in the stack.
    if (list.current?.contains(document.activeElement)) root.current?.focus();
    onDismiss(id);
  }

  return (
    <section aria-label="Notifications" {...props} className={cn(styles.root, className)}>
      <div
        ref={root}
        tabIndex={-1}
        className="outline-none"
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
        onFocus={(event) => setFocused(event.target.matches(':focus-visible'))}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
      >
        <motion.ol
          ref={list}
          className={styles.list}
          initial={false}
          animate={{ height }}
          transition={transition}
        >
          <AnimatePresence initial={false}>
            {newestFirst.map((toast, depth) => {
              const place = places[depth];
              return (
                place && (
                  <ToastCard
                    key={toast.id}
                    toast={toast}
                    depth={depth}
                    place={place}
                    expanded={expanded}
                    onHeight={saveHeight}
                    onDismiss={dismiss}
                  />
                )
              );
            })}
          </AnimatePresence>
        </motion.ol>
      </div>
    </section>
  );
}
