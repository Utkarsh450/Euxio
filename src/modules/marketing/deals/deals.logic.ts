import type { Deal } from './deals.types';

/** The day where the visitor is, as 2027-01-31. */
export const dayOf = (now: Date) =>
  [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');

/** Only what counts on this day. Before the day is known, only deals without dates. */
export function currentDeals(deals: readonly Deal[], day: string | null): Deal[] {
  return deals.filter(({ from, until }) => {
    if (day === null) return from === undefined && until === undefined;
    return (from ?? day) <= day && day <= (until ?? day);
  });
}

export const lastDay = (until: string) =>
  new Date(`${until}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
