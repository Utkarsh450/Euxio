import { addMonths, type IsoDay } from '@/registry/core/dates';

const written = (day: IsoDay, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(
    new Date(`${day}T00:00:00Z`),
  );
export const dayText = (day: IsoDay) => written(day, { month: 'short', day: 'numeric' });
export const yearText = (day: IsoDay) => day.slice(0, 4);

/** The next months, and which of them are skipped. The one after the pause is paid first. */
export function monthsFrom(nextCharge: IsoDay, skipped: number, count: number) {
  return Array.from({ length: count }, (_, index) => {
    const day = addMonths(nextCharge, index);
    return {
      day,
      name: written(day, { month: 'short' }),
      state: index < skipped ? 'skipped' : index === skipped ? 'next' : 'later',
    } as const;
  });
}

export const monthsText = (count: number) => (count === 1 ? '1 month' : `${count} months`);

export const moneyText = (amount: number, currency: string) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
