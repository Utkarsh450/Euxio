/** A day without a time or a time zone, like "2026-12-31". */
export type IsoDay = string;

/* Days are counted in UTC, so a time zone or summer time can never move them. */
const toDate = (day: IsoDay) => new Date(`${day}T00:00:00Z`);
const toDay = (date: Date): IsoDay => date.toISOString().slice(0, 10);
const two = (number: number) => String(number).padStart(2, '0');

/** Today where the person is, not in UTC. */
export const todayFor = (now: Date): IsoDay =>
  `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;

export function addDays(day: IsoDay, count: number): IsoDay {
  const date = toDate(day);
  date.setUTCDate(date.getUTCDate() + count);
  return toDay(date);
}

/** Keeps the day when it can: one month after 31 January is the last day of February. */
export function addMonths(day: IsoDay, count: number): IsoDay {
  const date = toDate(day);
  const wanted = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + count);
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(wanted, last));
  return toDay(date);
}

export const monthOf = (day: IsoDay) => day.slice(0, 7);

function startOfWeek(day: IsoDay, weekStartsOn: number): IsoDay {
  return addDays(day, -((toDate(day).getUTCDay() - weekStartsOn + 7) % 7));
}

/** Always six weeks, so the calendar keeps its height from month to month. */
export function weeksOf(day: IsoDay, weekStartsOn: number): readonly (readonly IsoDay[])[] {
  const first = startOfWeek(`${monthOf(day)}-01`, weekStartsOn);
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_day, index) => addDays(first, week * 7 + index)),
  );
}

/** Written this way, days compare correctly as text. */
export function clampDay(day: IsoDay, min?: IsoDay, max?: IsoDay): IsoDay {
  if (min && day < min) return min;
  return max && day > max ? max : day;
}

export function dayForKey(
  day: IsoDay,
  { key, shiftKey }: { key: string; shiftKey: boolean },
  weekStartsOn: number,
): IsoDay | undefined {
  const start = startOfWeek(day, weekStartsOn);
  const moves: Record<string, () => IsoDay> = {
    ArrowLeft: () => addDays(day, -1),
    ArrowRight: () => addDays(day, 1),
    ArrowUp: () => addDays(day, -7),
    ArrowDown: () => addDays(day, 7),
    Home: () => start,
    End: () => addDays(start, 6),
    PageUp: () => addMonths(day, shiftKey ? -12 : -1),
    PageDown: () => addMonths(day, shiftKey ? 12 : 1),
  };
  return moves[key]?.();
}

export const formatDay = (day: IsoDay, locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(toDate(day));
