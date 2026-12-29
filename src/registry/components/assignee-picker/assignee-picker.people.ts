import type { Person } from './assignee-picker.types';

/** "Mina Okafor" becomes "MO", and "Mina" becomes "M". */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  const first = Array.from(words[0] ?? '')[0] ?? '';
  const last = words.length > 1 ? (Array.from(words.at(-1) ?? '')[0] ?? '') : '';
  return (first + last).toUpperCase();
}

/** New people go to the end, so the circles never change places. */
export const toggleId = (value: readonly string[], id: string): readonly string[] =>
  value.includes(id) ? value.filter((other) => other !== id) : [...value, id];

/** The chosen people in the order they were added. Unknown ids are skipped. */
export function chosenPeople(people: readonly Person[], value: readonly string[]) {
  return value.flatMap((id) => people.find((person) => person.id === id) ?? []);
}
