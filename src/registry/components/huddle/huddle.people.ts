import type { HuddlePerson } from './huddle.types';

/** Circles that fit next to each other. */
export const PLACES = 4;

/** Who gets a circle, and how many people are left over. */
export function seatPeople(people: readonly HuddlePerson[], joined: boolean) {
  const places = PLACES - (joined ? 1 : 0);
  if (people.length <= places) return { seated: people, others: 0 };
  // The last place is needed for the "+3".
  return { seated: people.slice(0, places - 1), others: people.length - (places - 1) };
}

export const firstLetter = (name: string) => (Array.from(name.trim())[0] ?? '').toUpperCase();

export function speakingText(people: readonly HuddlePerson[], speaking: readonly string[]) {
  const names = people.filter(({ id }) => speaking.includes(id)).map(({ name }) => name);
  return names.length > 0 ? `${names.join(' and ')} speaking` : '';
}
