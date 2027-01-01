import { useEffect, useRef, useState } from 'react';
import { Action } from '@/registry/core/agent-action';
import { cn } from '@/registry/core/utils';
import { agentApprovalStyles as styles } from './agent-approval.styles';

interface ApprovalFormProps {
  label: string;
  start?: string;
  placeholder?: string;
  submit: string;
  /** Code: Enter makes a new line. Otherwise Enter sends it. */
  code?: boolean;
  /** It has to say something. */
  required?: boolean;
  onSubmit: (text: string) => void;
  onCancel: () => void;
}

/** One field with two buttons. Escape leaves it, Command or Control with Enter sends it. */
export function ApprovalForm({
  label,
  start = '',
  placeholder,
  submit,
  code = false,
  required = false,
  onSubmit,
  onCancel,
}: ApprovalFormProps) {
  const [text, setText] = useState(start);
  const field = useRef<HTMLTextAreaElement>(null);
  const empty = required && text.trim() === '';

  useEffect(() => {
    const it = field.current;
    it?.focus();
    it?.setSelectionRange(it.value.length, it.value.length);
  }, []);

  const send = () => {
    if (!empty) onSubmit(text);
  };

  return (
    <div className={styles.form}>
      <textarea
        ref={field}
        aria-label={label}
        value={text}
        rows={code ? 3 : 2}
        placeholder={placeholder}
        spellCheck={!code}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          // Enter also ends a word in Japanese or Chinese. That is not a decision.
          if (event.nativeEvent.isComposing) return;
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            onCancel();
          } else if (event.key === 'Enter') {
            const sends = code ? event.metaKey || event.ctrlKey : !event.shiftKey;
            if (!sends) return;
            event.preventDefault();
            send();
          }
        }}
        className={cn(styles.field, code && styles.mono)}
      />
      <div className={styles.formActions}>
        <span className={styles.hint}>{code ? 'Ctrl or ⌘ + Enter saves' : 'Enter sends it'}</span>
        <Action look="quiet" onClick={onCancel}>
          {code ? 'Cancel' : 'Back'}
        </Action>
        <Action look="approve" waits={empty} onClick={send}>
          {submit}
        </Action>
      </div>
    </div>
  );
}
