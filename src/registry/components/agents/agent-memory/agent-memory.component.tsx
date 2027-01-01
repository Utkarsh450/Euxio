import { Plus, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, useRef, useState } from 'react';
import { Action } from '@/registry/core/agent-action';
import { tints } from '@/registry/core/hues';
import { instant, spring } from '@/registry/core/motion';
import { playSound } from '@/registry/core/sound';
import { cn } from '@/registry/core/utils';
import { Field } from './agent-memory.field';
import { bringBack, changed, clean, countText, forget, type Forgotten } from './agent-memory.list';
import { agentMemoryStyles as styles } from './agent-memory.styles';
import type { AgentMemoryProps } from './agent-memory.types';

const folded = { height: 0, opacity: 0 };
const NEW = 'new';

/** What an agent knows about somebody, in plain sentences that can be corrected or forgotten. */
export function AgentMemory({
  title = 'Memory',
  items,
  onItemsChange,
  canAdd = false,
  className,
  ...props
}: AgentMemoryProps) {
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const undoSpot = useRef<HTMLSpanElement>(null);
  const transition = (useReducedMotion() ?? false) ? instant : spring;
  /** The line that is written in, or `NEW`. */
  const [writing, setWriting] = useState<string | null>(null);
  const [gone, setGone] = useState<Forgotten | null>(null);

  const focusOn = (name: string) =>
    requestAnimationFrame(() =>
      root.current?.querySelector<HTMLElement>(`[data-focus="${CSS.escape(name)}"]`)?.focus(),
    );
  function remove(item: string) {
    const next = forget(items, item);
    if (!next) return;
    playSound('remove');
    setGone(next.forgotten);
    onItemsChange(next.items);
    // Right where a slip can be taken back.
    requestAnimationFrame(() => undoSpot.current?.querySelector('button')?.focus());
  }
  function undo() {
    if (!gone) return;
    playSound('on');
    onItemsChange(bringBack(items, gone));
    setGone(null);
    focusOn(gone.item.id);
  }
  function add(text: string | null) {
    const words = clean(text ?? '');
    if (!words) return;
    playSound('drop');
    onItemsChange([...items, { id: crypto.randomUUID(), text: words, from: 'You said so' }]);
  }

  return (
    <section {...props} ref={root} aria-labelledby={id} className={cn(styles.root, className)}>
      <div className={styles.head}>
        <p id={id} className={styles.title}>
          {title}
        </p>
        <p className={styles.count}>{countText(items.length)}</p>
      </div>
      <div className={styles.panel}>
        {items.length === 0 && (
          <p className={styles.empty}>What the agent learns about you will be listed here.</p>
        )}
        <ul aria-labelledby={id} className={styles.list}>
          <AnimatePresence initial={false}>
            {items.map(({ id: item, text, from, icon, isNew }) => (
              <motion.li
                key={item}
                initial={folded}
                animate={{ height: 'auto', opacity: 1 }}
                exit={folded}
                transition={transition}
                className={styles.row}
              >
                <div className={styles.item}>
                  <div className={styles.words}>
                    {writing === item ? (
                      <Field
                        label="Correct this"
                        start={text}
                        onEnd={(next, byKey) => {
                          setWriting(null);
                          if (next !== null) {
                            const list = changed(items, item, next);
                            if (list !== items) onItemsChange(list);
                          }
                          if (byKey) focusOn(item);
                        }}
                      />
                    ) : (
                      <button
                        type="button"
                        data-focus={item}
                        title="Correct this"
                        onClick={() => setWriting(item)}
                        className={styles.text}
                      >
                        {text}
                      </button>
                    )}
                    {(from || isNew) && (
                      <p className={styles.from}>
                        {icon}
                        {from}
                        {isNew && <span className={cn(styles.fresh, tints.blue)}>New</span>}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label={`Forget: ${text}`}
                    onClick={() => remove(item)}
                    className={styles.forget}
                  >
                    <X aria-hidden />
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {canAdd &&
          (writing === NEW ? (
            <div className={styles.adding}>
              <Field
                label="Something to remember"
                start=""
                placeholder="Something to remember"
                onEnd={(text, byKey) => {
                  setWriting(null);
                  add(text);
                  if (byKey) focusOn(NEW);
                }}
              />
            </div>
          ) : (
            <button
              type="button"
              data-focus={NEW}
              onClick={() => setWriting(NEW)}
              className={styles.add}
            >
              <Plus aria-hidden />
              Add something
            </button>
          ))}
      </div>
      {gone && (
        <div className={styles.undo}>
          <p aria-live="polite" className={styles.undoText}>
            Forgotten: {gone.item.text}
          </p>
          <span ref={undoSpot} className="flex shrink-0">
            <Action look="quiet" onClick={undo}>
              Undo
            </Action>
          </span>
        </div>
      )}
    </section>
  );
}
