import type { CrewMember } from './agent-crew.types';

export const lead = { id: 'mara', name: 'Mara', color: '#b8502f' };

interface Plan extends Omit<CrewMember, 'doing' | 'status' | 'done'> {
  /** The tick at which it starts, and how many ticks each step takes. */
  from: number;
  pace: number;
  says: readonly string[];
}

/** Three helpers who move a bakery to a new till. The last one has to wait for the first. */
const plans: readonly Plan[] = [
  {
    id: 'otto',
    name: 'Otto',
    color: '#3f6fd1',
    steps: 4,
    order: 'Bring over every price, and ask me before you round one.',
    from: 0,
    pace: 7,
    says: ['Reads the old prices', 'Matches 212 breads', 'Writes the new list', 'Checks the sums'],
  },
  {
    id: 'pia',
    name: 'Pia',
    color: '#7a54c9',
    steps: 3,
    order: 'One screen is enough. Big buttons, they have flour on their hands.',
    from: 3,
    pace: 9,
    says: ['Sketches the screen', 'Builds the buttons', 'Tries it with one thumb'],
  },
  {
    id: 'rui',
    name: 'Rui',
    color: '#a86a00',
    steps: 4,
    order: 'The prices are in. You can start with the regulars.',
    from: 28,
    pace: 5,
    says: ['Imports the regulars', 'Merges doubles', 'Sends a test receipt', 'Cleans up'],
  },
];
/** After the end they rest for a while, and begin again. */
export const ROUND = 62;

export function membersAt(tick: number): CrewMember[] {
  return plans.map(({ from, pace, says, ...member }) => {
    const done = Math.max(0, Math.min(member.steps, Math.floor((tick - from) / pace)));
    if (tick < from) return { ...member, done: 0, status: 'waiting', doing: 'Waits for Otto' };
    return done === member.steps
      ? { ...member, done, status: 'done', doing: 'Finished' }
      : { ...member, done, status: 'working', doing: says[done] ?? '' };
  });
}

/** The lead steps in now and then. The others are there whenever they work. */
export const historyAt = (tick: number): string[][] =>
  Array.from({ length: tick + 1 }, (_, moment) => [
    ...membersAt(moment).flatMap(({ id, status }, index) =>
      status === 'working' && (moment * 7 + index * 5) % 9 > 1 ? [id] : [],
    ),
    ...(moment % 11 < 2 || moment > 48 ? [lead.id] : []),
  ]).map((ids, moment) => (moment > 52 ? [] : ids));
