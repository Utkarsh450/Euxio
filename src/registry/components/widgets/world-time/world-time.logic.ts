/** How many minutes a time zone is ahead of UTC at this moment. Summer time counts. */
export function aheadOf(now: number, timeZone?: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(now);
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  const there = Date.UTC(
    read('year'),
    read('month') - 1,
    read('day'),
    read('hour'),
    read('minute'),
  );
  return Math.round((there - Math.floor(now / 60_000) * 60_000) / 60_000);
}

/** The difference to your own time, for example "+4.5 h". */
export function differenceText(minutes: number): string {
  if (minutes === 0) return 'Same';
  const hours = Math.abs(minutes) / 60;
  return `${minutes > 0 ? '+' : '−'}${Number(hours.toFixed(2))} h`;
}

const two = (value: number) => String(value).padStart(2, '0');

/** The time there, and how much of the day is over from 0 to 1. */
export function dayAt(now: number, timeZone: string) {
  const minutes = (((Math.floor(now / 60_000) + aheadOf(now, timeZone)) % 1440) + 1440) % 1440;
  return { text: `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`, part: minutes / 1440 };
}
