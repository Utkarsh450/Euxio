import type { SalesHour } from './sales-bars.types';

export const totalOf = (hours: readonly SalesHour[]) =>
  hours.reduce((sum, { value }) => sum + value, 0);

/** The height of each bar from 0 to 1. A little is always left, so small sales can be seen. */
export function heightsOf(hours: readonly SalesHour[]): number[] {
  const most = Math.max(1, ...hours.map(({ value }) => value));
  return hours.map(({ value }) => (value > 0 ? Math.max(0.1, value / most) : 0));
}

export function bestOf(hours: readonly SalesHour[]): string | undefined {
  const best = hours.reduce<SalesHour | undefined>(
    (top, hour) => (hour.value > (top?.value ?? 0) ? hour : top),
    undefined,
  );
  return best?.id;
}
