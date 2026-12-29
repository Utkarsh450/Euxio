import type { SecurityIssue } from './security-check.types';

/** The part of the outline between two pieces that stays open, until everything is solved. */
const GAP = 0.035;

/** Where each piece of the shield begins and how long it is. The whole outline is 1. */
export function piecesOf(count: number, whole: boolean) {
  const long = 1 / Math.max(1, count);
  const gap = whole || count < 2 ? 0 : GAP;
  return Array.from({ length: Math.max(1, count) }, (_, index) => ({
    start: index * long + gap / 2,
    long: long - gap,
  }));
}

/** Splits them, and forgets solved ones that no longer exist. */
export const splitIssues = (issues: readonly SecurityIssue[], solved: readonly string[]) => ({
  open: issues.filter(({ id }) => !solved.includes(id)),
  closed: issues.filter(({ id }) => solved.includes(id)),
});

export function titleFor(open: number): string {
  if (open === 0) return 'Your account is protected';
  return open === 1 ? '1 thing to look at' : `${open} things to look at`;
}
