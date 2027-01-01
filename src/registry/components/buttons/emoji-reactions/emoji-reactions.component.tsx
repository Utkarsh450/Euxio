import { SmilePlus } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useEffectEvent, useId, useRef, useState } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { useEmojiFlight } from './emoji-reactions.hook';
import { emojiReactionsStyles as styles } from './emoji-reactions.styles';
import type { EmojiReactionsProps } from './emoji-reactions.types';
import { playSound } from '@/registry/core/sound';

const bouncy = { ...spring, bounce: 0.3 } as const;

/** Reaction chips with a picker. The list lives in your app, so it can be saved anywhere. */
export function EmojiReactions({
  reactions,
  choices,
  onToggle,
  className,
  ...props
}: EmojiReactionsProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const picker = useRef<HTMLDivElement>(null);
  const pickerId = useId();
  const fly = useEmojiFlight(row, reactions);
  const transition = useReducedMotion() ? instant : bouncy;

  function close() {
    setOpen(false);
    addButton.current?.focus();
  }

  const closeFromKeyboard = useEffectEvent(close);
  useEffect(() => {
    if (!open) return undefined;
    picker.current?.querySelector('button')?.focus();
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeFromKeyboard();
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <div {...props} ref={root} className={cn(styles.root, className)}>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={picker}
            id={pickerId}
            className={styles.picker}
            initial={{ opacity: 0, scale: 0.7, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 6 }}
            transition={transition}
          >
            {choices.map((choice) => (
              <button
                key={choice.emoji}
                type="button"
                aria-label={choice.label}
                aria-pressed={reactions.some(({ emoji, mine }) => mine && emoji === choice.emoji)}
                onClick={(event) => {
                  fly(choice.emoji, event.currentTarget);
                  playSound('pop');
                  onToggle(choice);
                  close();
                }}
                className={styles.choice}
              >
                {choice.emoji}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <div ref={row} className={styles.row}>
        <AnimatePresence initial={false} mode="popLayout">
          {reactions.map(({ emoji, label, count, mine }) => (
            <motion.button
              key={emoji}
              layout="position"
              type="button"
              aria-label={`${label}, ${count}`}
              aria-pressed={mine}
              onClick={() => {
                playSound(mine ? 'off' : 'pop');
                onToggle({ emoji, label });
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              whileTap={{ scale: 0.92 }}
              transition={transition}
              className={cn(styles.chip, mine && styles.mine)}
            >
              <span data-emoji={emoji} className={styles.emoji}>
                {emoji}
              </span>
              <RollingNumber value={count} />
            </motion.button>
          ))}
        </AnimatePresence>
        <motion.button
          ref={addButton}
          layout="position"
          transition={transition}
          type="button"
          aria-label="Add a reaction"
          aria-expanded={open}
          aria-controls={open ? pickerId : undefined}
          onClick={() => setOpen(!open)}
          className={styles.add}
        >
          <SmilePlus aria-hidden className={styles.icon} />
        </motion.button>
      </div>
    </div>
  );
}
