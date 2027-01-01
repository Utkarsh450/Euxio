import { useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { arrowIndex } from '@/registry/core/arrow-keys';
import { findMentions, queryAt, search } from './agent-composer.mentions';
import type { AgentComposerProps, ComposerMention } from './agent-composer.types';

type MentionProps = Pick<
  AgentComposerProps,
  'value' | 'onValueChange' | 'mentions' | 'onMentionSearch'
>;

/** Puts text where the caret is, as if it was typed, so undo still works. */
function type(field: HTMLTextAreaElement, text: string, from: number, to: number) {
  field.focus();
  field.setSelectionRange(from, to);
  // oxlint-disable-next-line typescript/no-deprecated -- nothing else keeps the undo history
  if (document.execCommand?.('insertText', false, text)) return;
  field.setRangeText(text, from, to, 'end');
  field.dispatchEvent(new Event('input', { bubbles: true }));
}

/** Finds and inserts mentions while people write. */
export function useMentions(
  field: RefObject<HTMLTextAreaElement | null>,
  { value, mentions = [], onMentionSearch }: Omit<MentionProps, 'onValueChange'>,
) {
  const [caret, setCaret] = useState<number>();
  const [active, setActive] = useState({ query: '', index: 0 });
  /** Escape closes the list for this "@". */
  const [closedAt, setClosedAt] = useState<number>();
  /** A search can take them out of the list, but they stay in the text. */
  const [picked, setPicked] = useState<readonly ComposerMention[]>([]);
  const asked = useRef<string>(undefined);

  const known = [...picked, ...mentions.filter(({ id }) => picked.every((one) => one.id !== id))];
  const found = findMentions(value, known);
  const query = caret === undefined ? undefined : queryAt(value, caret);
  // A finished mention is not a search.
  const searches =
    query && query.start !== closedAt && found.every((one) => one.start !== query.start);
  const matches = searches ? (onMentionSearch ? mentions : search(mentions, query.text)) : [];
  const index = active.query === query?.text ? Math.min(active.index, matches.length - 1) : 0;

  /** After every change of the text or the caret. */
  function track({ value: text, selectionStart, selectionEnd }: HTMLTextAreaElement) {
    const at = selectionStart === selectionEnd ? selectionStart : undefined;
    setCaret(at);
    const next = at === undefined ? undefined : queryAt(text, at);
    if (next?.start !== closedAt) setClosedAt(undefined);
    if (next?.text !== asked.current && next) onMentionSearch?.(next.text);
    asked.current = next?.text;
  }

  function pick(mention: ComposerMention) {
    if (!field.current || !query || caret === undefined) return;
    setPicked([...picked.filter(({ id }) => id !== mention.id), mention]);
    const space = /^\s/.test(value.slice(caret)) ? '' : ' ';
    type(field.current, `@${mention.label}${space}`, query.start, caret);
  }

  /** For the button, where there is no "@" on the keyboard. */
  function start() {
    const element = field.current;
    if (!element) return;
    const { selectionStart: from, selectionEnd: to } = element;
    type(element, from === 0 || /\s/.test(value[from - 1] ?? '') ? '@' : ' @', from, to);
  }

  /** True when the key was for the list, and not for the text. */
  function onKey(event: KeyboardEvent<HTMLTextAreaElement>): boolean {
    const { key, currentTarget: element } = event;
    if (key === 'Backspace' && element.selectionStart === element.selectionEnd) {
      // The whole mention goes at once: a half one means nothing.
      const whole = found.find(({ end }) => end === element.selectionStart);
      if (whole) element.setSelectionRange(whole.start, whole.end);
      return false;
    }
    const chosen = matches[index];
    if (!chosen || !query) return false;
    const next = key.startsWith('Arrow') ? arrowIndex(key, index, matches.length) : undefined;
    if (next !== undefined) setActive({ query: query.text, index: next });
    else if (key === 'Escape') setClosedAt(query.start);
    else if ((key === 'Enter' && !event.shiftKey) || key === 'Tab') pick(chosen);
    else return false;
    event.preventDefault();
    // A dialog around it must not close too.
    event.stopPropagation();
    return true;
  }

  return {
    found,
    matches,
    index,
    track,
    leave: () => setCaret(undefined),
    pick,
    start,
    onKey,
    setIndex: (next: number) => setActive({ query: query?.text ?? '', index: next }),
  };
}
