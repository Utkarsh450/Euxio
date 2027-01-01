import { Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { arrowIndex } from '@/registry/core/arrow-keys';
import { useDismiss } from '@/registry/core/dismiss';
import { cn } from '@/registry/core/utils';
import { useReveal } from './create-menu.hook';
import { createMenuStyles as styles } from './create-menu.styles';
import type { CreateMenuProps } from './create-menu.types';

/** A button that opens up into its own menu. */
export function CreateMenu({
  items,
  label = 'Create',
  align = 'center',
  disabled = false,
  className,
  ...props
}: CreateMenuProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const reveal = useReveal(trigger, menu, align);

  function close(returnFocus: boolean) {
    setOpen(false);
    reveal.hide();
    if (returnFocus) trigger.current?.focus();
  }
  useDismiss(open, root, (reason) => close(reason === 'escape'));

  useEffect(() => {
    if (open) menu.current?.querySelector('button')?.focus();
  }, [open]);

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, now: number) {
    const next = arrowIndex(event.key, now, items.length);
    if (next === undefined) return;
    event.preventDefault();
    menu.current?.querySelectorAll('button')[next]?.focus();
  }

  return (
    <div {...props} ref={root} className={cn(styles.root, className)}>
      <button
        ref={trigger}
        type="button"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          setOpen(true);
          reveal.show();
        }}
        className={styles.trigger}
      >
        <Plus aria-hidden className={styles.plus} />
        {label}
      </button>
      <div
        inert={!open}
        style={{ visibility: reveal.visible ? 'visible' : 'hidden' }}
        className={cn(styles.shadow, styles[align])}
      >
        <motion.div
          ref={menu}
          id={menuId}
          role="menu"
          aria-label={label}
          style={{ clipPath: reveal.clipPath }}
          className={styles.menu}
        >
          {/* The button's text, so it fades instead of vanishing. */}
          <motion.span
            aria-hidden
            style={{ opacity: reveal.ghostOpacity, left: reveal.left }}
            className={styles.ghost}
          >
            <motion.span style={{ rotate: reveal.ghostTurn }}>
              <Plus className={styles.plus} />
            </motion.span>
            {label}
          </motion.span>
          <motion.div role="none" style={{ opacity: reveal.contentOpacity }}>
            {items.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                tabIndex={-1}
                onKeyDown={(event) => moveFocus(event, index)}
                onClick={() => {
                  close(true);
                  item.onSelect();
                }}
                className={styles.item}
              >
                {item.icon && (
                  <span aria-hidden className={styles.icon}>
                    {item.icon}
                  </span>
                )}
                {item.label}
              </button>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
