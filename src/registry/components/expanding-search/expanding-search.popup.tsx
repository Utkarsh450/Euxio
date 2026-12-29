import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { expandingSearchStyles as styles } from './expanding-search.styles';

/** Scrolls only the list. `scrollIntoView` would also move the page. */
export function keepInView(option: HTMLElement) {
  const list = option.closest('[data-scroll]');
  if (!list) return;
  const row = option.getBoundingClientRect();
  const view = list.getBoundingClientRect();
  if (row.top < view.top) list.scrollTop -= view.top - row.top;
  else if (row.bottom > view.bottom) list.scrollTop += row.bottom - view.bottom;
}

/** Grows and shrinks with its content, so loading, results and messages never snap. */
export function SearchPopup({ view, children }: { view: string; children: ReactNode }) {
  const content = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | 'auto'>('auto');
  const transition = useReducedMotion() ? instant : spring;

  useEffect(() => {
    const element = content.current;
    if (!element || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97, y: -4 }}
      animate={{ opacity: 1, scale: 1, y: 0, height, pointerEvents: 'auto' }}
      exit={{ opacity: 0, scale: 0.98, y: -4, pointerEvents: 'none' }}
      transition={transition}
      className={styles.popup}
    >
      <div ref={content} data-scroll="" className={styles.content}>
        <motion.div
          key={view}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={transition}
        >
          {children}
        </motion.div>
      </div>
    </motion.div>
  );
}
