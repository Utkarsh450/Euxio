/** Pixels. */
export const FACE = 40;
export const OVERLAP = 12;

/** Up to this many faces fly into the list. A longer list scrolls, and would cut them off. */
export const MOST_FLYING = 8;

/** The middle of a face in the closed group. */
export function middleOf(index: number): number {
  return index * (FACE - OVERLAP) + FACE / 2;
}

/** Where a face goes while the pointer is on another one: aside, and the pointed one comes up. */
export function placeFor(index: number, pointed: number | null) {
  if (pointed === null) return { x: 0, y: 0, scale: 1 };
  if (index === pointed) return { x: 0, y: -5, scale: 1.12 };
  return { x: index < pointed ? -7 : 7, y: 0, scale: 1 };
}

export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/);
  const letters = words.length > 1 ? [words[0], words.at(-1)] : words;
  return letters
    .map((word) => Array.from(word ?? '')[0] ?? '')
    .join('')
    .toUpperCase();
}

/** Shows one more face instead of a lonely "+1". */
export function splitPeople<Person>(people: readonly Person[], max: number) {
  const count = people.length - max === 1 ? people.length : Math.max(1, max);
  return { shown: people.slice(0, count), rest: Math.max(0, people.length - count) };
}
