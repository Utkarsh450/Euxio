import { motion } from 'motion/react';
import { useRef, useState } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { useDeleteButton } from './delete-button.hook';
import { DeleteIcon } from './delete-button.icon';
import { letterMotion } from './delete-button.motion';
import { deleteButtonStyles as styles } from './delete-button.styles';
import type { DeleteButtonProps } from './delete-button.types';

export function DeleteButton({
  itemName,
  onDelete,
  onUndo,
  onGone,
  label = 'Delete',
  undoTime = 5,
  disabled = false,
  className,
  ...props
}: DeleteButtonProps) {
  const button = useDeleteButton({
    onDelete,
    onUndo,
    label,
    undoTime,
    ...(onGone ? { onGone } : {}),
  });
  const { phase, still } = button;
  const words = useRef<HTMLSpanElement>(null);
  /** From each letter to the bin. Measured at the click, because fonts differ. */
  const [distances, setDistances] = useState<readonly number[]>([]);
  const eating = phase !== 'idle';
  const asksUndo = phase === 'undo';
  const width = still ? instant : spring;

  function press() {
    if (phase === 'idle' && words.current) {
      const letters = Array.from(words.current.children);
      setDistances(
        letters.map((letter) => (letter instanceof HTMLElement ? letter.offsetLeft + 12 : 0)),
      );
    }
    button.press();
  }

  return (
    <div {...props} className={cn(styles.root, className)}>
      <button
        type="button"
        aria-label={asksUndo ? `Undo deleting ${itemName}` : `${label} ${itemName}`}
        aria-busy={phase === 'eating'}
        disabled={disabled || phase === 'gone'}
        onClick={press}
        onPointerEnter={button.hold}
        onPointerLeave={button.release}
        onFocus={button.hold}
        onBlur={button.release}
        className={styles.button}
      >
        <DeleteIcon phase={phase} left={button.left} still={still} />
        <motion.span
          aria-hidden
          initial={false}
          // Stays wide until the last letter is gone.
          animate={{ width: phase === 'idle' || phase === 'eating' ? 'auto' : 0 }}
          transition={width}
          className={styles.slot}
        >
          <span ref={words} className={cn(styles.words, 'relative')}>
            {Array.from(label, (letter, index) => (
              <motion.span
                // oxlint-disable-next-line react/no-array-index-key -- letters repeat, and never change places
                key={index}
                initial={false}
                animate={letterMotion(eating, index, distances[index] ?? 0, still)}
                className={styles.letter}
              >
                {letter}
              </motion.span>
            ))}
          </span>
        </motion.span>
        <motion.span
          aria-hidden
          initial={false}
          animate={{ width: asksUndo ? 'auto' : 0, opacity: asksUndo ? 1 : 0 }}
          transition={width}
          className={cn(styles.slot, 'overflow-hidden')}
        >
          <span className={styles.words}>Undo</span>
        </motion.span>
      </button>
      {button.error && (
        <p role="alert" className={styles.error}>
          {button.error}
        </p>
      )}
      <output className="sr-only">
        {asksUndo && `${itemName} deleted. You can undo it.`}
        {phase === 'idle' && button.undone && `${itemName} is back`}
      </output>
    </div>
  );
}
