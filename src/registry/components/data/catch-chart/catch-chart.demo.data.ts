import type { CatchPoint } from './catch-chart.types';

const cities = ['Lisbon', 'Oslo', 'Osaka', 'Austin', 'Cape Town'];
const meals = ['Lunch', 'Dinner', 'Late night'];

/** The same orders every time. Oslo is slow, Osaka orders small, and late nights take longer. */
export function makeOrders(count: number): CatchPoint[] {
  let seed = 4_211;
  const next = () => {
    seed = (seed * 16_807) % 2_147_483_647;
    return seed / 2_147_483_647;
  };
  const bell = () => (next() + next() + next()) / 3 - 0.5;
  return Array.from({ length: count }, (_, index) => {
    const city = Math.floor(next() ** 1.25 * cities.length);
    const meal = Math.floor(next() * meals.length);
    const minutes = 27 + bell() * 30 + (city === 1 ? 16 : 0) + meal * 5;
    const price =
      32 + bell() * 46 + (city === 2 ? -11 : 0) + (city === 3 ? 13 : 0) + minutes * 0.25;
    return {
      id: `order-${index}`,
      x: Math.round(Math.max(6, minutes)),
      y: Math.round(Math.max(5, price) * 10) / 10,
      groups: { city: cities[city] ?? 'Other', meal: meals[meal] ?? 'Other' },
    };
  });
}
