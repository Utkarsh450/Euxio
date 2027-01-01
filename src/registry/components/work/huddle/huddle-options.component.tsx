import { Ellipsis } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useId, useRef, useState } from 'react';
import { useDismiss } from '@/registry/core/dismiss';
import { instant, spring } from '@/registry/core/motion';
import { huddleStyles as styles } from './huddle.styles';
import type { HuddleOption } from './huddle.types';

/** The "More" button and its short list. */
export function HuddleOptions({ options }: { options: readonly HuddleOption[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLFieldSetElement>(null);
  const id = useId();
  const transition = useReducedMotion() ? instant : spring;

  useDismiss(open, root, (reason) => {
    setOpen(false);
    if (reason === 'escape') trigger.current?.focus();
  });
  useEffect(() => {
    if (open) list.current?.querySelector('button')?.focus({ preventScroll: true });
  }, [open]);

  return (
    <div ref={root}>
      <button
        ref={trigger}
        type="button"
        aria-label="More options"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
        className={styles.key}
      >
        <Ellipsis aria-hidden className={styles.icon} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.fieldset
            ref={list}
            id={id}
            aria-label="More options"
            initial={{ opacity: 0, scale: 0.92, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0, pointerEvents: 'auto' }}
            exit={{ opacity: 0, scale: 0.95, y: 4, pointerEvents: 'none' }}
            transition={transition}
            className={styles.menu}
          >
            {options.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  setOpen(false);
                  trigger.current?.focus();
                  option.onSelect();
                }}
                className={styles.option}
              >
                {option.icon && (
                  <span aria-hidden className={styles.optionIcon}>
                    {option.icon}
                  </span>
                )}
                {option.label}
              </button>
            ))}
          </motion.fieldset>
        )}
      </AnimatePresence>
    </div>
  );
}
