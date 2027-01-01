import { Check, Copy, MapPinPlus, X } from 'lucide-react';
import type { RefObject } from 'react';
import { Action } from '@/registry/core/agent-action';
import type { CopyState } from '@/registry/core/copy';
import { pinNotesStyles as styles } from './pin-notes.styles';

const words = { idle: 'Copy prompt', copied: 'Copied', failed: 'Try again' } as const;

interface BarProps {
  add: RefObject<HTMLSpanElement | null>;
  count: number;
  picking: boolean;
  copied: CopyState;
  onPick: () => void;
  onCopy: () => void;
}

function statusOf(count: number, picking: boolean, copied: CopyState): string {
  if (picking) return 'Choose a part';
  if (copied === 'failed') return 'That didn’t work';
  if (count === 0) return 'No notes yet';
  return count === 1 ? '1 note' : `${count} notes`;
}

/** Adds a pin, and takes all notes along. */
export function Bar({ add, count, picking, copied, onPick, onCopy }: BarProps) {
  return (
    <div className={styles.bar}>
      <span ref={add}>
        <Action look="outline" onClick={onPick}>
          {picking ? <X aria-hidden /> : <MapPinPlus aria-hidden />}
          {picking ? 'Cancel' : 'Add pin'}
        </Action>
      </span>
      <output className={styles.status}>{statusOf(count, picking, copied)}</output>
      {!picking && (
        <Action look="approve" waits={count === 0} onClick={onCopy}>
          {copied === 'copied' ? <Check aria-hidden /> : <Copy aria-hidden />}
          <span aria-live="polite">{words[copied]}</span>
        </Action>
      )}
    </div>
  );
}
