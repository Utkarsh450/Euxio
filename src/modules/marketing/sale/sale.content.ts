import type { Sale } from './sale.types';

/**
 * The strip above the header. Without `from` it says that the sale is coming. With the days filled
 * in it names the day, turns live by itself and leaves after the last day. `null` takes it away.
 */
export const sale: Sale | null = {
  id: 'launch',
  soon: 'Our {season} sale is going live soon',
  live: 'Our {season} sale is live',
  action: { label: 'See pricing', to: '/pricing' },
};
