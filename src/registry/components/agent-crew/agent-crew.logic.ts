import type { CrewMember } from './agent-crew.types';

/** Moments that fit in the strip. */
export const MOMENTS = 44;
/** Pixels above each other. */
export const ROWS = 5;

export const clock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

export const stepsOf = (members: readonly CrewMember[]) => ({
  done: members.reduce((sum, { done }) => sum + done, 0),
  all: members.reduce((sum, { steps }) => sum + steps, 0),
});

/** So the pill is just as wide as what is in it, before anything is measured. */
export function pillWidth(members: readonly CrewMember[]): number {
  const faces = 28 + members.length * 20;
  const dots = members.reduce((sum, { steps }) => sum + steps * 8 + 5, 0);
  return 12 + faces + 14 + dots + 12 + 44 + 34;
}

export interface Pixel {
  column: number;
  row: number;
  /** Who it stands for. */
  id: string;
}

/**
 * The strip: for every moment, one pixel for each one at work. They grow from the middle, up and
 * down in turn, so a busy team looks like a loud voice.
 */
export function pixelsOf(history: readonly (readonly string[])[]): Pixel[] {
  const middle = Math.floor(ROWS / 2);
  return history.slice(-MOMENTS).flatMap((ids, column) =>
    ids.slice(0, ROWS).map((id, index) => ({
      column,
      row: middle + (index % 2 === 0 ? -index / 2 : (index + 1) / 2),
      id,
    })),
  );
}

/** One sentence for screen readers. */
export function crewInWords(members: readonly CrewMember[]): string {
  const count = (status: CrewMember['status']) =>
    members.filter((member) => member.status === status).length;
  const { done, all } = stepsOf(members);
  return `${done} of ${all} steps done. ${count('working')} at work, ${count('waiting')} waiting, ${count('done')} finished.`;
}
