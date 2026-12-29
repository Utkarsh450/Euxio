import { motion, useIsPresent } from 'motion/react';
import { useLayoutEffect, useRef, useState, type Ref } from 'react';
import type { Opening } from './context-menu.hook';
import { ContextMenuList } from './context-menu.list';
import { placeMenu } from './context-menu.place';
import { contextMenuStyles as styles } from './context-menu.styles';
import type { ContextMenuItem } from './context-menu.types';

interface PopupProps {
  ref?: Ref<HTMLDivElement>;
  opening: Opening;
  label: string;
  items: readonly ContextMenuItem[];
  onRun: (item: ContextMenuItem) => void;
}

/** The menu itself. It measures itself before it is first painted. */
export function ContextMenuPopup({ ref, opening, label, items, onRun }: PopupProps) {
  const box = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState({ left: 0, top: 0, origin: 'top left' });
  const present = useIsPresent();
  const { point, byKeyboard } = opening;

  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    setPlace(
      placeMenu(
        point,
        { width: element.offsetWidth, height: element.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight },
      ),
    );
    const target = byKeyboard ? '[role=menuitem]' : '[role=menu]';
    element.querySelector<HTMLElement>(target)?.focus({ preventScroll: true });
  }, [point, byKeyboard]);

  return (
    <div
      ref={ref}
      inert={!present}
      style={{ left: place.left, top: place.top }}
      className={styles.layer}
    >
      <motion.div
        ref={box}
        data-popup=""
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.97 }}
        style={{ transformOrigin: place.origin }}
        className={styles.menu}
      >
        <ContextMenuList label={label} items={items} onRun={onRun} />
      </motion.div>
    </div>
  );
}
