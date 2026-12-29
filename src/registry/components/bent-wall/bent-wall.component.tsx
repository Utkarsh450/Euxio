import { X } from 'lucide-react';
import { useRef, useState } from 'react';
import { playSound } from '@/registry/core/sound';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createWallStage } from './bent-wall.stage';
import { bentWallStyles as styles } from './bent-wall.styles';
import type { BentWallProps } from './bent-wall.types';

/** A wall of tiles that bends around you. Drag to walk along it, and open a tile to use what is on it. */
export function BentWall({
  label,
  tiles,
  columns = 4,
  bend = 0.6,
  gap = 18,
  onOpenChange,
  className,
  ...props
}: BentWallProps) {
  const root = useRef<HTMLElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const [open, setOpen] = useState<string | null>(null);
  const at = tiles.findIndex(({ id }) => id === open);
  const isOpen = at >= 0;
  const stage = useStage(root, createWallStage, {
    count: tiles.length,
    columns,
    gap,
    bend,
    open: at,
  });

  function change(next: string | null) {
    if (next === open) return;
    playSound(next === null ? 'whoosh' : 'pop');
    // The button of the tile comes back with the next drawing. The keyboard goes on from there.
    if (open !== null) requestAnimationFrame(() => buttons.current.get(open)?.focus());
    setOpen(next);
    onOpenChange?.(next);
  }

  return (
    // A press beside the open tile puts it back. The keyboard has Escape and the button for it.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <section
      {...props}
      ref={root}
      aria-label={label}
      data-open={isOpen ? '' : undefined}
      onClick={(event) => {
        props.onClick?.(event);
        const inOpen =
          event.target instanceof Element && event.target.closest('[data-tile][data-open]');
        if (isOpen && !inOpen) change(null);
      }}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (event.key === 'Escape' && isOpen) change(null);
      }}
      className={cn(styles.root, '@container', className)}
    >
      <ul className={styles.list}>
        {tiles.map(({ id, label: name, content }, index) => {
          const isThis = id === open;
          return (
            <li
              key={id}
              data-tile=""
              data-open={isThis ? '' : undefined}
              inert={isOpen && !isThis}
              className={styles.tile}
            >
              <div inert={!isThis} className={styles.content}>
                {content}
              </div>
              {!isThis && (
                <button
                  ref={(button) => {
                    if (button) buttons.current.set(id, button);
                    else buttons.current.delete(id);
                  }}
                  type="button"
                  aria-label={`Open ${name}`}
                  onFocus={(event) => {
                    if (event.currentTarget.matches(':focus-visible')) stage.current?.show(index);
                  }}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (!stage.current?.wasDragged() || event.detail === 0) change(id);
                  }}
                  className={styles.open}
                />
              )}
            </li>
          );
        })}
      </ul>
      <div aria-hidden data-open={isOpen ? '' : undefined} className={styles.edge} />
      {isOpen && (
        <button
          // oxlint-disable-next-line jsx-a11y/no-autofocus -- the button that had the focus is gone
          autoFocus
          type="button"
          aria-label={`Close ${tiles[at]?.label ?? ''}`}
          className={styles.close}
        >
          <X aria-hidden className="size-4.5" />
        </button>
      )}
    </section>
  );
}
