import { Trash2 } from 'lucide-react';
import { motion, useIsPresent, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Action } from '@/registry/core/agent-action';
import type { Box } from '@/registry/core/box';
import { useDismiss } from '@/registry/core/dismiss';
import { instant, spring } from '@/registry/core/motion';
import { NOTE, placeNote } from './pin-notes.logic';
import { pinNotesStyles as styles } from './pin-notes.styles';

interface NoteProps {
  target: string;
  start: string;
  part: Box;
  room: { width: number; height: number };
  onClose: (text: string, focus: boolean) => void;
}

/** The small card in which a note is written. Pressing somewhere else keeps the words. */
export function Note({ target, start, part, room, onClose }: NoteProps) {
  const [text, setText] = useState(start);
  const root = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const still = useReducedMotion() ?? false;
  const { left, top, from } = placeNote(part, room);

  useEffect(() => {
    const { current } = field;
    current?.focus({ preventScroll: true });
    current?.setSelectionRange(current.value.length, current.value.length);
  }, []);
  const present = useIsPresent();
  const closed = useRef(false);
  /** Only once: closing moves the focus, and that looks like leaving the note. */
  function close(words: string, focus: boolean) {
    if (closed.current) return;
    closed.current = true;
    onClose(words, focus);
  }
  // Escape goes back to what was there before.
  useDismiss(present, root, (reason) => {
    if (reason === 'escape') close(start, true);
    else close(text, false);
  });

  return (
    <motion.dialog
      ref={root}
      open
      // On its way out nobody can reach it any more.
      inert={!present}
      aria-hidden={!present}
      aria-label={`Note for ${target}`}
      initial={still ? false : { opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: still ? 1 : 0.96, pointerEvents: 'none' }}
      transition={still ? instant : { ...spring, visualDuration: 0.2 }}
      style={{ left, top, width: NOTE.width, transformOrigin: from }}
      className={styles.note}
    >
      <div className={styles.noteHead}>
        <span className={styles.noteName}>{target}</span>
        {start && (
          <button
            type="button"
            aria-label={`Delete the note for ${target}`}
            onClick={() => close('', true)}
            className={styles.remove}
          >
            <Trash2 aria-hidden />
          </button>
        )}
      </div>
      <textarea
        ref={field}
        aria-label="What should change?"
        placeholder="What should change?"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
          event.preventDefault();
          close(text, true);
        }}
        className={styles.field}
      />
      <div className={styles.noteFoot}>
        <span aria-hidden className={styles.hint}>
          Enter to save
        </span>
        <Action look="approve" onClick={() => close(text, true)}>
          Done
        </Action>
      </div>
    </motion.dialog>
  );
}
