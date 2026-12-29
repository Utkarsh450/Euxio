import { useHydrated } from '@/shared/lib/use-hydrated';
import { DealCard } from './deal-card.component';
import { deals as allDeals } from './deals.content';
import { currentDeals, dayOf } from './deals.logic';
import { dealsStyles as styles } from './deals.styles';
import type { Deal } from './deals.types';

const today = () => dayOf(new Date());

/** What is on offer today. Takes no room when there is nothing. */
export function Deals({ deals = allDeals }: { deals?: readonly Deal[] }) {
  // The static HTML can't know which day it is read on.
  const day = useHydrated() ? today() : null;
  const current = currentDeals(deals, day);
  if (current.length === 0) return null;
  return (
    <section aria-labelledby="deals-title">
      <h2 id="deals-title" className="sr-only">
        Current deals
      </h2>
      <ul className={styles.list}>
        {current.map((deal) => (
          <DealCard key={deal.id} deal={deal} />
        ))}
      </ul>
    </section>
  );
}
