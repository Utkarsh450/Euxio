import { ArrowUp, LoaderCircle } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, useRef, useState, type FormEvent } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { useDust, usePlaceholder } from './vanishing-input.hook';
import { vanishingInputStyles as styles } from './vanishing-input.styles';
import type { VanishingInputProps } from './vanishing-input.types';

/** A field that blows the sent text away. If sending fails, the text is back at once. */
export function VanishingInput({
  onSend,
  placeholders,
  label = 'Message',
  every = 3,
  className,
  ...props
}: VanishingInputProps) {
  const [text, setText] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const messageId = useId();
  const { status, error, run, reset } = useAsyncAction();
  const { canvas, blow } = useDust();
  const still = useReducedMotion() ?? false;
  const hint = usePlaceholder(placeholders, every, text === '' && !still);
  const pending = status === 'pending';
  const slide = still ? instant : spring;

  async function send(event: FormEvent) {
    event.preventDefault();
    const sent = text.trim();
    if (!sent || pending) return;
    if (input.current && !still) blow(input.current);
    setText('');
    const outcome = await run((signal) => onSend(sent, signal));
    // Whatever was typed in the meantime is newer, so it stays.
    if (!outcome.ok) setText((now) => now || sent);
  }

  return (
    <form {...props} onSubmit={(event) => void send(event)} className={cn(styles.root, className)}>
      <div className={styles.field}>
        <input
          ref={input}
          type="text"
          value={text}
          aria-label={label}
          aria-invalid={status === 'error'}
          aria-describedby={messageId}
          autoComplete="off"
          onChange={(event) => {
            setText(event.target.value);
            if (status === 'error' || status === 'success') reset();
          }}
          className={styles.input}
        />
        <canvas ref={canvas} aria-hidden className={styles.canvas} />
        <span aria-hidden className={styles.hint}>
          <AnimatePresence initial={false} mode="popLayout">
            {text === '' && status !== 'pending' && (
              <motion.span
                key={hint}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={slide}
                className={styles.hintText}
              >
                {hint}
              </motion.span>
            )}
          </AnimatePresence>
        </span>
        <button
          type="submit"
          aria-label={pending ? 'Sending' : 'Send'}
          disabled={pending || text.trim() === ''}
          className={styles.send}
        >
          {pending ? (
            <LoaderCircle aria-hidden className="size-5 animate-spin motion-reduce:animate-none" />
          ) : (
            <ArrowUp aria-hidden className="size-5" />
          )}
        </button>
      </div>
      <output id={messageId} className={cn(styles.message, status === 'error' && styles.error)}>
        {status === 'success' && 'Sent'}
        {status === 'error' && error}
      </output>
    </form>
  );
}
