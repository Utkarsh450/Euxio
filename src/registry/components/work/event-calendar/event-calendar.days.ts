import type { IsoDay } from '@/registry/core/dates';
import type { CalendarEvent } from './event-calendar.types';

/** Finds the events of a day without going through all of them each time. */
export function groupByDay(
  events: readonly CalendarEvent[],
): ReadonlyMap<IsoDay, readonly CalendarEvent[]> {
  const days = new Map<IsoDay, CalendarEvent[]>();
  for (const event of events) days.set(event.date, [...(days.get(event.date) ?? []), event]);
  return days;
}

export const tint = (color: string, amount: number) =>
  `color-mix(in oklab, ${color} ${amount}%, var(--card))`;
