import type { SearchItem } from './command-search.types';

type Words = Pick<SearchItem, 'name' | 'description' | 'keywords'>;

const wordsOf = (text: string) =>
  text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

/** One wrong, missing, extra or swapped letter. */
export function isTypo(typed: string, word: string): boolean {
  if (typed === word || Math.abs(typed.length - word.length) > 1) return false;
  let start = 0;
  while (start < typed.length && typed[start] === word[start]) start += 1;
  let end = 0;
  while (
    end < Math.min(typed.length, word.length) - start &&
    typed.at(-1 - end) === word.at(-1 - end)
  ) {
    end += 1;
  }
  const left = typed.slice(start, typed.length - end);
  const right = word.slice(start, word.length - end);
  if (left.length <= 1 && right.length <= 1) return true;
  return left.length === 2 && right.length === 2 && left === `${right[1]}${right[0]}`;
}

/** How well one typed word fits, from 0 for not at all. */
function scoreWord(typed: string, { name, description, keywords = '' }: Words): number {
  const inName = wordsOf(name);
  const known = wordsOf(keywords);
  if (inName.includes(typed)) return 10;
  if (inName.some((word) => word.startsWith(typed))) return 8;
  if (name.toLowerCase().includes(typed)) return 6;
  if (known.some((word) => word.startsWith(typed))) return 5;
  if (`${description} ${keywords}`.toLowerCase().includes(typed)) return 3;
  // Short words have too many neighbours to guess.
  if (typed.length >= 4 && [...inName, ...known].some((word) => isTypo(typed, word))) return 1;
  return 0;
}

/** Every typed word must fit somewhere. The score is 0 if one does not. */
export function scoreItem(query: string, item: Words): number {
  const scores = wordsOf(query).map((typed) => scoreWord(typed, item));
  return scores.includes(0) ? 0 : scores.reduce((sum, score) => sum + score, 1);
}
