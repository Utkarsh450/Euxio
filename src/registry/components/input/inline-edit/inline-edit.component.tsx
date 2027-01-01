import { Check, LoaderCircle, Pencil, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useId, useRef, useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { checkDraft } from './inline-edit.draft';
import { inlineEditStyles as styles } from './inline-edit.styles';
import type { InlineEditProps } from './inline-edit.types';

/** Text that turns into a field where it stands. Nothing is lost when saving fails. */
export function InlineEdit({
  label,
  value,
  onSave,
  validate,
  placeholder = 'Add text',
  disabled = false,
  className,
  ...props
}: InlineEditProps) {
  /** The text being edited, or null while reading. */
  const [draft, setDraft] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const { status, error, run, reset } = useAsyncAction();
  const input = useRef<HTMLInputElement>(null);
  const readButton = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);
  const labelId = useId();
  const messageId = useId();
  const transition = useReducedMotion() ? instant : spring;
  const editing = draft !== null;
  const pending = status === 'pending';
  const message = problem ?? error;

  useEffect(() => {
    if (editing) {
      input.current?.focus();
      input.current?.select();
    } else if (wasEditing.current) readButton.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  function stop() {
    setDraft(null);
    setProblem(null);
  }

  async function save() {
    if (draft === null || pending) return;
    const check = checkDraft(draft, value, validate);
    if (check.type === 'invalid') {
      setProblem(check.message);
      return;
    }
    if (check.type === 'unchanged') {
      reset();
      stop();
      return;
    }
    const { ok } = await run((signal) => onSave(check.value, { signal }));
    if (ok) stop();
  }

  return (
    <div {...props} className={cn(styles.root, className)}>
      <span id={labelId} className={styles.label}>
        {label}
      </span>
      {editing ? (
        <form
          noValidate
          className={cn(styles.field, message && styles.invalid)}
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <input
            ref={input}
            value={draft}
            readOnly={pending}
            aria-labelledby={labelId}
            aria-invalid={Boolean(message)}
            aria-describedby={messageId}
            onChange={(event) => {
              setDraft(event.target.value);
              setProblem(null);
              if (status === 'error') reset();
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Escape') return;
              reset();
              stop();
            }}
            className={styles.input}
          />
          <button
            type="submit"
            aria-label={pending ? 'Saving' : 'Save'}
            aria-disabled={pending}
            className={styles.button}
          >
            {pending ? (
              <LoaderCircle aria-hidden className={styles.spinner} />
            ) : (
              <Check aria-hidden className={styles.icon} />
            )}
          </button>
          <button
            type="button"
            aria-label="Cancel"
            onClick={() => {
              reset();
              stop();
            }}
            className={styles.button}
          >
            <X aria-hidden className={styles.icon} />
          </button>
        </form>
      ) : (
        <button
          ref={readButton}
          type="button"
          disabled={disabled}
          aria-label={`Edit ${label}: ${value || placeholder}`}
          onClick={() => {
            reset();
            setDraft(value);
          }}
          className={styles.read}
        >
          <span className={cn(styles.text, !value && styles.placeholder)}>
            {value || placeholder}
          </span>
          {status === 'success' ? (
            <motion.span
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={transition}
            >
              <Check aria-hidden className={styles.saved} />
            </motion.span>
          ) : (
            <Pencil aria-hidden className={styles.pencil} />
          )}
        </button>
      )}
      <p id={messageId} aria-live="polite" className={styles.message}>
        {message}
        {status === 'success' && <span className="sr-only">Saved</span>}
      </p>
    </div>
  );
}
