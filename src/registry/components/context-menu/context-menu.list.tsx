import { motion } from 'motion/react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { rowForKey } from './context-menu.keys';
import { ContextMenuRow } from './context-menu.row';
import { contextMenuStyles as styles } from './context-menu.styles';
import type { ContextMenuItem } from './context-menu.types';

interface ListProps {
  label: string;
  items: readonly ContextMenuItem[];
  /** Runs an item and closes everything. */
  onRun: (item: ContextMenuItem) => void;
  /** Only in a submenu: goes back to the row that opened it. */
  onBack?: () => void;
}

/** The rows of one menu. One soft highlight glides from row to row. */
export function ContextMenuList({ label, items, onRun, onBack }: ListProps) {
  const list = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  const [glow, setGlow] = useState<{ top: number; height: number } | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const rows = () => list.current?.querySelectorAll<HTMLElement>(':scope > div > [role=menuitem]');

  function glowOn(row: HTMLElement) {
    const slot = row.parentElement;
    if (!slot) return;
    const top = slot.offsetTop + slot.clientTop + row.offsetTop;
    setGlow((now) => (now?.top === top ? now : { top, height: row.offsetHeight }));
  }

  function moveWithKeys(event: KeyboardEvent) {
    if (event.key === 'Tab') event.preventDefault();
    if (event.key === 'ArrowLeft' && onBack) {
      event.preventDefault();
      event.stopPropagation();
      onBack();
      return;
    }
    const next = rowForKey(event.key, active, items);
    if (next === undefined) return;
    event.preventDefault();
    // A submenu is inside its parent, which must not move too.
    event.stopPropagation();
    rows()?.[next]?.focus();
  }

  return (
    <div
      ref={list}
      role="menu"
      tabIndex={-1}
      data-menu=""
      aria-label={label}
      onKeyDown={moveWithKeys}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'mouse' || openId) return;
        setGlow(null);
      }}
      className={styles.list}
    >
      {glow && (
        <motion.span
          aria-hidden
          data-glow=""
          initial={{ y: glow.top, height: glow.height, opacity: 0 }}
          animate={{ y: glow.top, height: glow.height, opacity: 1 }}
          className={styles.glow}
        />
      )}
      {items.map((item, index) => (
        <ContextMenuRow
          key={item.id}
          item={item}
          open={openId === item.id}
          onOpenChange={(open) => setOpenId(open ? item.id : null)}
          onActive={(row) => {
            setActive(index);
            glowOn(row);
            if (openId !== item.id) setOpenId(null);
          }}
          onRun={onRun}
          submenu={
            item.items && (
              <ContextMenuList
                label={item.label}
                items={item.items}
                onRun={onRun}
                onBack={() => {
                  rows()?.[index]?.focus();
                  setOpenId(null);
                }}
              />
            )
          }
        />
      ))}
    </div>
  );
}
