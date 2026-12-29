import { motion, useIsPresent } from 'motion/react';
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { cn } from '@/registry/core/utils';
import { placeSubmenu } from './context-menu.place';
import { contextMenuStyles as styles } from './context-menu.styles';

interface SubmenuProps {
  row: RefObject<HTMLElement | null>;
  /** Opened with the keyboard, so the focus goes in. */
  enter: boolean;
  children: ReactNode;
}

/** Opens next to its row. It can be opened again while it is still fading out. */
export function ContextSubmenu({ row, enter, children }: SubmenuProps) {
  const box = useRef<HTMLDivElement>(null);
  const [{ side, shift, slide }, setPlace] = useState<ReturnType<typeof placeSubmenu>>({
    side: 'right',
    shift: 0,
    slide: 0,
  });
  const present = useIsPresent();

  useLayoutEffect(() => {
    if (!present || !box.current || !row.current) return;
    setPlace(
      placeSubmenu(
        row.current.getBoundingClientRect(),
        { width: box.current.offsetWidth, height: box.current.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight },
      ),
    );
    if (enter) box.current.querySelector<HTMLElement>('[role=menuitem]')?.focus();
  }, [present, enter, row]);

  return (
    <motion.div
      ref={box}
      data-submenu=""
      inert={!present}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      style={{
        marginTop: shift,
        marginLeft: slide,
        transformOrigin: side === 'right' ? 'top left' : 'top right',
      }}
      className={cn(styles.menu, styles.submenu, styles[side])}
    >
      {children}
    </motion.div>
  );
}
