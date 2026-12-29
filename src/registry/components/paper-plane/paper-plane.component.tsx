import { Check, Send } from 'lucide-react';
import { useId } from 'react';
import { cn } from '@/registry/core/utils';
import { usePaperPlane } from './paper-plane.hook';
import { usePaper } from './paper-plane.motion';
import { PaperSheet } from './paper-plane.sheet';
import { paperPlaneStyles as styles } from './paper-plane.styles';
import type { PaperPlaneProps } from './paper-plane.types';

export function PaperPlane({
  onSend,
  label = 'Write a note',
  placeholder = 'A hello, a bug, an idea…',
  sendLabel = 'Fold and send',
  sentTitle = 'It is on its way',
  sentText = 'Thank you for writing.',
  className,
  ...props
}: PaperPlaneProps) {
  const id = useId();
  const letter = usePaperPlane(onSend);
  const { phase, error } = letter;
  const paper = usePaper(phase, letter.onFolded, letter.onFlown);
  const writing = phase === 'writing';
  const sent = phase === 'sent';

  return (
    <div {...props} aria-busy={!writing && !sent} className={cn(styles.root, className)}>
      {!sent && <PaperSheet paper={paper} />}
      <form
        onSubmit={letter.send}
        inert={!writing}
        className={cn(styles.layer, styles.form, !writing && styles.hidden)}
      >
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        <textarea
          ref={letter.field}
          id={id}
          value={letter.message}
          onChange={(event) => letter.setMessage(event.target.value)}
          placeholder={placeholder}
          aria-describedby={error ? `${id}-error` : undefined}
          className={styles.field}
        />
        <div className={styles.foot}>
          {error && (
            <p id={`${id}-error`} role="alert" className={styles.error}>
              {error}
            </p>
          )}
          <button type="submit" className={styles.send}>
            {sendLabel}
            <Send aria-hidden className={styles.sendIcon} />
          </button>
        </div>
      </form>
      <div inert={!sent} className={cn(styles.layer, styles.sent, !sent && styles.hidden)}>
        <span aria-hidden className={styles.check}>
          <Check />
        </span>
        <output>
          {sent && (
            <>
              <span className={cn('block', styles.sentTitle)}>{sentTitle}</span>
              <span className={cn('block', styles.sentText)}>{sentText}</span>
            </>
          )}
        </output>
        <button ref={letter.again} type="button" onClick={letter.restart} className={styles.again}>
          Write another
        </button>
      </div>
    </div>
  );
}
