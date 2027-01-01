import type { Sale } from './sale.types';

const written = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

/** The day where the visitor is, as 2027-01-31. */
export const dayOf = (now: Date) =>
  [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');

/** What the strip says on this day, or null when there is nothing to say. */
export function saleOn({ soon, live, from, until }: Sale, day: string | null) {
  if (day === null) return from || until ? null : { isLive: false, text: soon, note: null };
  if (until && day > until) return null;
  if (!from) return { isLive: false, text: soon, note: null };
  return day < from
    ? { isLive: false, text: soon, note: `Starts ${written(from)}` }
    : { isLive: true, text: live, note: until ? `Until ${written(until)}` : null };
}
