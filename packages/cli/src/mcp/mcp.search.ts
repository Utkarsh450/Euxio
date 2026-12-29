import type { LibraryEntry } from '../library.types.ts';

/** Words that say nothing about which component someone wants. */
const empty = new Set(
  'a an and the for with of to in on that this my some react component components ui show want need'.split(
    ' ',
  ),
);
const wordsIn = (text: string) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1 && !empty.has(word))
    // "buttons" also finds "button".
    .map((word) => (word.length > 3 ? word.replace(/s$/, '') : word));

/** A word in the name says more than one in the description. */
const scoreOf = (
  { name, title, description, keywords }: LibraryEntry,
  words: readonly string[],
) => {
  const places = [
    { text: `${name} ${title}`.toLowerCase(), worth: 5 },
    { text: keywords.toLowerCase(), worth: 3 },
    { text: description.toLowerCase(), worth: 2 },
  ];
  return words
    .map((word) =>
      Math.max(0, ...places.map(({ text, worth }) => (text.includes(word) ? worth : 0))),
    )
    .reduce((sum, worth) => sum + worth, 0);
};

/** The best matches first. Without words, everything in the order of the library. */
export function search(entries: readonly LibraryEntry[], query: string, limit: number) {
  const words = [...new Set(wordsIn(query))];
  if (words.length === 0) return entries.slice(0, limit);
  return entries
    .map((entry) => ({ entry, score: scoreOf(entry, words) }))
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ entry }) => entry);
}
