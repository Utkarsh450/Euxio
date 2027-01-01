import { AnimatePresence, MotionConfig, useReducedMotion } from 'motion/react';
import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { instant } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { useOpening } from './context-menu.hook';
import { isMenuKey } from './context-menu.keys';
import { useLongPress } from './context-menu.long-press.hook';
import { ContextMenuPopup } from './context-menu.popup';
import { contextMenuStyles as styles } from './context-menu.styles';
import type { ContextMenuItem, ContextMenuProps } from './context-menu.types';

const quick = { type: 'spring', bounce: 0, visualDuration: 0.18 } as const;

/** Opens with a right click, a long press, or Shift and F10 on something with the focus. */
export function ContextMenu({
  label,
  items,
  children,
  onOpenChange,
  className,
  ...props
}: ContextMenuProps) {
  const menu = useRef<HTMLDivElement>(null);
  const { opening, open, close } = useOpening(menu, onOpenChange);
  const { swallowClick, ...press } = useLongPress((point, target) => open(point, target));
  const reducedMotion = useReducedMotion();

  function run(item: ContextMenuItem) {
    close(true);
    item.onSelect?.();
  }

  return (
    <>
      {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- the events bubble up from what is inside, which has its own role */}
      <div
        {...props}
        {...press}
        onClickCapture={(event) => {
          if (!swallowClick()) return;
          event.preventDefault();
          event.stopPropagation();
        }}
        onContextMenu={(event) => {
          event.preventDefault();
          if (!(event.target instanceof Element)) return;
          open({ x: event.clientX, y: event.clientY }, event.target);
        }}
        onKeyDown={(event) => {
          if (!isMenuKey(event) || !(event.target instanceof HTMLElement)) return;
          event.preventDefault();
          const box = event.target.getBoundingClientRect();
          open({ x: box.left + 12, y: box.bottom - 12 }, event.target, true);
        }}
        className={cn(styles.area, className)}
      >
        {children}
      </div>
      {/* On the page itself, so nothing can cut it off. */}
      {typeof document !== 'undefined' &&
        createPortal(
          <MotionConfig transition={reducedMotion ? instant : quick}>
            <AnimatePresence>
              {opening && (
                <ContextMenuPopup
                  key={opening.id}
                  ref={menu}
                  opening={opening}
                  label={label}
                  items={items}
                  onRun={run}
                />
              )}
            </AnimatePresence>
          </MotionConfig>,
          document.body,
        )}
    </>
  );
}
