import { Check } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { playSound } from '@/registry/core/sound';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createBill } from './split-bill.engine';
import { partsOf } from './split-bill.print';
import { leftOf, sharesOf } from './split-bill.shares';
import { splitBillStyles as styles } from './split-bill.styles';
import type { BillItem, SplitBillProps } from './split-bill.types';

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const inDollars = (amount: number) => dollars.format(amount);
const nothing: readonly BillItem[] = [];

/** One bill for a whole table, on paper you can take in your hand. Everyone tears off their own part. */
export function SplitBill({
  place,
  note,
  people,
  shared = nothing,
  format = inDollars,
  onPaidChange,
  defaultPrinted = false,
  className,
  ...props
}: SplitBillProps) {
  const [paid, setPaid] = useState<readonly string[]>([]);
  const [state, setState] = useState<'blank' | 'prints' | 'printed'>(
    defaultPrinted ? 'printed' : 'blank',
  );
  const [said, setSaid] = useState('');
  const host = useRef<HTMLDivElement>(null);
  const shares = useMemo(() => sharesOf(people, shared), [people, shared]);
  const left = leftOf(shares, paid);

  function change(next: readonly string[]) {
    setPaid(next);
    onPaidChange?.(next);
  }
  function pay(id: string) {
    const share = shares.find(({ person }) => person.id === id);
    if (!share || paid.includes(id)) return;
    const next = [...paid, id];
    const rest = leftOf(shares, next);
    setSaid(
      `${share.person.name} paid ${format(share.total)}. ${rest > 0 ? `${format(rest)} left.` : 'All paid.'}`,
    );
    if (rest === 0) playSound('success');
    change(next);
  }
  const stage = useStage(host, createBill, {
    place,
    note,
    shares,
    format,
    isPrinted: state !== 'blank',
    onPrinted: () => setState('printed'),
    onTear: pay,
  });

  function press() {
    if (state === 'printed') {
      setSaid('');
      change([]);
      setState('blank');
      // A new bill follows as soon as the old one is gone.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => setState(stage.current?.tear ? 'prints' : 'printed')),
      );
    } else if (state === 'blank') setState('prints');
  }

  return (
    <section aria-label={`Bill of ${place}`} {...props} className={cn(styles.root, className)}>
      <div className={styles.machine}>
        <div className={styles.top}>
          <span className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden
              className={cn(
                styles.light,
                state === 'prints' && styles.works,
                state === 'printed' && styles.ready,
              )}
            />
            <span className={styles.place}>{place}</span>
          </span>
          {note && <span className={styles.note}>{note}</span>}
        </div>
        <div className={styles.amountRow}>
          <span>
            <span className="sr-only">Left to pay: </span>
            <RollingNumber value={left} format={format} className={styles.amount} />
          </span>
          <button
            type="button"
            aria-disabled={state === 'prints'}
            onClick={press}
            className={cn(styles.button, state === 'printed' && styles.quiet)}
          >
            {{ blank: 'Print bill', prints: 'Printing', printed: 'Print again' }[state]}
          </button>
        </div>
        <ul aria-label="People" className={styles.people}>
          {shares.map(({ person, total }) => {
            const isPaid = paid.includes(person.id);
            return (
              <li key={person.id}>
                <button
                  type="button"
                  aria-disabled={isPaid || state !== 'printed'}
                  aria-label={`${person.name}, ${format(total)}${isPaid ? ', paid' : ', tear off'}`}
                  onClick={() => {
                    if (isPaid || state !== 'printed') return;
                    if (!stage.current?.tear(person.id)) pay(person.id);
                  }}
                  className={styles.person}
                >
                  {isPaid && <Check aria-hidden />}
                  {person.name}
                </button>
              </li>
            );
          })}
        </ul>
        <span aria-hidden className={styles.slot} />
      </div>
      <div ref={host} style={{ height: partsOf(shares).long + 50 }} className={styles.paper} />
      <output className="sr-only">{said}</output>
    </section>
  );
}
