import { useRef } from 'react';
import { agentMemoryStyles as styles } from './agent-memory.styles';

interface FieldProps {
  label: string;
  start: string;
  placeholder?: string;
  /** Gets the text, or null when people gave up. */
  onEnd: (text: string | null, byKey: boolean) => void;
}

/** Enter keeps it, Escape does not, and leaving keeps it too. */
export function Field({ label, start, placeholder, onEnd }: FieldProps) {
  const ended = useRef(false);
  function end(text: string | null, byKey: boolean) {
    if (ended.current) return;
    ended.current = true;
    onEnd(text, byKey);
  }
  return (
    <textarea
      // oxlint-disable-next-line jsx-a11y/no-autofocus -- people just asked to write here
      autoFocus
      rows={1}
      aria-label={label}
      defaultValue={start}
      placeholder={placeholder}
      enterKeyHint="done"
      onFocus={(event) => event.target.setSelectionRange(start.length, start.length)}
      onBlur={(event) => end(event.target.value, false)}
      onKeyDown={(event) => {
        // Enter also ends a word in Japanese or Chinese. That is not the end of the text.
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'Enter' && !event.shiftKey) {
          event.preventDefault();
          end(event.currentTarget.value, true);
        }
        if (event.key === 'Escape') {
          event.stopPropagation();
          end(null, true);
        }
      }}
      className={styles.field}
    />
  );
}
