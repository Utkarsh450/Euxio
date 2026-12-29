import type { ComposerMention } from './agent-composer.types';

type Named = Pick<ComposerMention, 'id' | 'label'>;

export interface Found {
  id: string;
  start: number;
  end: number;
}

const isWord = (letter: string | undefined) =>
  letter !== undefined && /[\p{L}\p{N}_]/u.test(letter);

/** Every mention in the text. "@Anna" is never taken for "@Ann". */
export function findMentions(text: string, known: readonly Named[]): Found[] {
  const longest = known.toSorted((one, other) => other.label.length - one.label.length);
  const found: Found[] = [];
  let at = text.indexOf('@');
  while (at >= 0) {
    const start = at;
    // Not in the middle of an address like "me@example.com".
    const hit = isWord(text[start - 1])
      ? undefined
      : longest.find(
          ({ label }) =>
            text.startsWith(label, start + 1) && !isWord(text[start + 1 + label.length]),
        );
    const end = start + 1 + (hit?.label.length ?? 0);
    if (hit) found.push({ id: hit.id, start, end });
    at = text.indexOf('@', end);
  }
  return found;
}

export interface Query {
  /** Where the "@" is. */
  start: number;
  text: string;
}

/** What is being searched for, when the caret stands in a word that starts with "@". */
export function queryAt(text: string, caret: number): Query | undefined {
  const [, word] = /(?:^|[^\p{L}\p{N}_@])@([^\s@]{0,40})$/u.exec(text.slice(0, caret)) ?? [];
  return word === undefined ? undefined : { start: caret - word.length - 1, text: word };
}

/** Those that start with it come first. */
export function search(mentions: readonly ComposerMention[], query: string) {
  const wanted = query.toLowerCase();
  const rank = ({ label, hint = '' }: ComposerMention) => {
    if (label.toLowerCase().startsWith(wanted)) return 0;
    return `${label} ${hint}`.toLowerCase().includes(wanted) ? 1 : 2;
  };
  return mentions
    .filter((mention) => rank(mention) < 2)
    .toSorted((one, other) => rank(one) - rank(other));
}
