import { useEffect, useRef, useState } from 'react';
import { agentPlanStyles as styles } from './agent-plan.styles';

interface StepFieldProps {
  label: string;
  start?: string;
  placeholder?: string;
  /** Enter. The text is not empty. */
  onSubmit: (text: string) => void;
  /** Escape, or somebody went elsewhere without a change. */
  onClose: () => void;
}

/** One line of text in place. Enter and going elsewhere keep it, Escape does not. */
export function StepField({ label, start = '', placeholder, onSubmit, onClose }: StepFieldProps) {
  const [text, setText] = useState(start);
  const field = useRef<HTMLTextAreaElement>(null);
  /** Escape also makes the field go away, which must not save it. */
  const left = useRef(false);

  useEffect(() => {
    field.current?.focus();
    field.current?.select();
  }, []);

  return (
    <textarea
      ref={field}
      rows={1}
      aria-label={label}
      placeholder={placeholder}
      value={text}
      // A step is one line. Pasted line breaks become spaces.
      onChange={(event) => setText(event.target.value.replaceAll(/\s*\n\s*/g, ' '))}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          left.current = true;
          onClose();
        } else if (event.key === 'Enter') {
          event.preventDefault();
          if (text.trim()) {
            onSubmit(text);
            setText('');
          } else {
            left.current = true;
            onClose();
          }
        }
      }}
      onBlur={() => {
        if (left.current) return;
        left.current = true;
        if (text.trim()) onSubmit(text);
        onClose();
      }}
      className={styles.field}
    />
  );
}
