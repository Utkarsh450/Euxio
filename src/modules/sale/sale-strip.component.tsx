import { ArrowRight, X } from 'lucide-react';
import { Link } from 'react-router';
import { seasons } from '@/shared/lib/season';
import { useHydrated } from '@/shared/lib/use-hydrated';
import { useSeason } from '@/shared/lib/use-season';
import { SaleScene } from './sale-scene.component';
import { closeSale } from './sale.closed';
import { sale as currentSale } from './sale.content';
import { dayOf, saleOn } from './sale.logic';
import { saleStyles as styles } from './sale.styles';
import type { Sale } from './sale.types';

const today = () => dayOf(new Date());

/** All four names are in the HTML, and only the right one shows, so the text never changes. */
function SeasonText({ text }: { text: string }) {
  const [before, after] = text.split('{season}');
  if (after === undefined) return text;
  return (
    <>
      {before}
      {seasons.map((season) => (
        <span key={season} className={styles.season[season]}>
          {season}
        </span>
      ))}
      {after}
    </>
  );
}

function close(id: string) {
  closeSale(id);
  // The pressed button is gone, so the keyboard goes on from the page.
  document.querySelector<HTMLElement>('#main')?.focus({ preventScroll: true });
}

/** One line above the header. It scrolls away with the page. */
export function SaleStrip({ sale = currentSale }: { sale?: Sale | null }) {
  // The static HTML can't know which day it is read on.
  const day = useHydrated() ? today() : null;
  const season = useSeason();
  const now = sale && saleOn(sale, day);
  if (!sale || !now) return null;

  return (
    <aside aria-label="Sale" className={styles.root}>
      {season && <SaleScene season={season} />}
      <p className={styles.text}>
        <span className={styles.badge}>{now.isLive ? 'Live' : 'Soon'}</span>
        <span className={styles.message}>
          <SeasonText text={now.text} />
        </span>
        {now.note && <span className={styles.note}>{now.note}</span>}
        <Link to={sale.action.to} className={styles.action}>
          {sale.action.label}
          <ArrowRight aria-hidden className={styles.arrow} />
        </Link>
      </p>
      <button
        type="button"
        aria-label="Close sale message"
        onClick={() => close(sale.id)}
        className={styles.close}
      >
        <X aria-hidden className="size-4" />
      </button>
    </aside>
  );
}
