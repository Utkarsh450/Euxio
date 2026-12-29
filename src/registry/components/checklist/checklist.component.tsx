import { Plus, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, useRef, useState } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { progressText } from './checklist.items';
import { checklistStyles as styles } from './checklist.styles';
import type { ChecklistProps } from './checklist.types';

/** A list to tick off. Press Enter to add several items in a row. */
export function Checklist({
  label,
  items,
  onToggle,
  onAdd,
  onRemove,
  addLabel = 'Add an item',
  className,
  ...props
}: ChecklistProps) {
  const [draft, setDraft] = useState('');
  const titleId = useId();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  /** True from adding an item until its row has fully opened. */
  const following = useRef(false);
  const transition = useReducedMotion() ? instant : spring;

  /** Keeps a new row in sight while it opens. */
  function follow() {
    if (following.current && list.current) list.current.scrollTop = list.current.scrollHeight;
  }
  function remove(id: string) {
    // Keep the keyboard in the list instead of dropping it at the top of the page.
    const index = items.findIndex((item) => item.id === id);
    const neighbor = items[index + 1] ?? items[index - 1];
    const box = neighbor && document.getElementById(`${titleId}-${neighbor.id}`);
    (box ?? input.current)?.focus();
    onRemove?.(id);
  }

  return (
    <section {...props} aria-labelledby={titleId} className={cn(styles.root, className)}>
      <div className={styles.header}>
        <span id={titleId} className={styles.title}>
          {label}
        </span>
        <span aria-live="polite" className={styles.progress}>
          {progressText(items)}
        </span>
      </div>
      <ul
        ref={list}
        onWheel={() => {
          following.current = false;
        }}
        className={styles.list}
      >
        <AnimatePresence initial={false}>
          {items.map(({ id, text, done }) => (
            <motion.li
              key={id}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1, pointerEvents: 'auto' }}
              exit={{ height: 0, opacity: 0, pointerEvents: 'none' }}
              transition={transition}
              onUpdate={follow}
              onAnimationComplete={() => {
                follow();
                if (id === items.at(-1)?.id) following.current = false;
              }}
              className={styles.row}
            >
              <div className={styles.line}>
                {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control -- the text is deeper inside */}
                <label className={styles.label}>
                  <input
                    id={`${titleId}-${id}`}
                    type="checkbox"
                    checked={done}
                    onChange={() => onToggle(id)}
                    className="sr-only"
                  />
                  <span aria-hidden className={styles.box}>
                    <svg viewBox="0 0 24 24" className={styles.check}>
                      <motion.path
                        d="M5 13l4.5 4.5L19 7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={false}
                        animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
                        transition={transition}
                      />
                    </svg>
                  </span>
                  <span className={styles.textBox}>
                    <span className={styles.text}>{text}</span>
                  </span>
                </label>
                {onRemove && (
                  <button
                    type="button"
                    aria-label={`Remove ${text}`}
                    onClick={() => remove(id)}
                    className={styles.remove}
                  >
                    <X aria-hidden className={styles.icon} />
                  </button>
                )}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {onAdd && (
        <form
          className={styles.add}
          onSubmit={(event) => {
            event.preventDefault();
            const text = draft.trim();
            if (!text) return;
            following.current = true;
            onAdd(text);
            setDraft('');
          }}
        >
          <Plus aria-hidden className={styles.plus} />
          <input
            ref={input}
            value={draft}
            aria-label={addLabel}
            placeholder={addLabel}
            enterKeyHint="done"
            onChange={(event) => setDraft(event.target.value)}
            className={styles.input}
          />
        </form>
      )}
    </section>
  );
}
