import type { PricingPlan } from './pricing-cards.types';

/** Cents only show when there are some. */
export function priceFormat(currency: string, locale: string) {
  const whole = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  });
  const exact = new Intl.NumberFormat(locale, { style: 'currency', currency });
  return (price: number) => (Number.isInteger(price) ? whole : exact).format(price);
}

/** The most you save with a year, in whole percent. Rounded down, so it never promises too much. */
export function bestSaving(plans: readonly PricingPlan[]): number {
  const savings = plans.map(({ monthly, yearly }) =>
    monthly > 0 ? Math.floor(((monthly - yearly) / monthly) * 100 + 1e-9) : 0,
  );
  return Math.max(0, ...savings);
}
