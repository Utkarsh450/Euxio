import { motion, useReducedMotion } from 'motion/react';
import { useId, useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { useContentHeight } from '@/registry/core/content-height';
import { addMonths } from '@/registry/core/dates';
import { instant, spring } from '@/registry/core/motion';
import { playSound } from '@/registry/core/sound';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { Chooser } from './pause-plan.chooser';
import { dayText, moneyText, monthsText, yearText } from './pause-plan.months';
import { pausePlanStyles as styles } from './pause-plan.styles';
import type { PausePlanProps } from './pause-plan.types';

const lengths = [1, 2, 3];

/** A membership that can rest for a while. The day of the next payment moves while people choose. */
export function PausePlan({
  plan,
  note,
  price,
  currency = 'USD',
  nextCharge,
  paused,
  onPausedChange,
  onSave,
  choices = lengths,
  className,
  ...props
}: PausePlanProps) {
  const titleId = useId();
  const still = useReducedMotion() ?? false;
  const { ref, height } = useContentHeight();
  const [months, setMonths] = useState<number | null>(null);
  const { status, error, run, reset } = useAsyncAction();
  const saving = status === 'pending';
  const day = addMonths(nextCharge, months ?? paused);

  async function save(next: number) {
    if (saving) return;
    const { ok } = await run((signal) => onSave?.(next, { signal }));
    if (!ok) return;
    playSound(next > 0 ? 'off' : 'on');
    onPausedChange(next);
    setMonths(null);
  }
  function choose(next: number | null) {
    reset();
    playSound('tick');
    setMonths(next);
  }

  return (
    <section {...props} aria-labelledby={titleId} className={cn(styles.root, className)}>
      <motion.div
        initial={false}
        animate={{ height: height ?? 'auto' }}
        transition={still ? instant : spring}
      >
        <div ref={ref} className={styles.inside}>
          <div className={styles.head}>
            <div className="min-w-0">
              <h3 id={titleId} className={styles.plan}>
                {plan}
              </h3>
              {note && <p className={styles.note}>{note}</p>}
            </div>
            <span className={styles.badge}>
              <span aria-hidden data-paused={paused > 0 ? '' : undefined} className={styles.dot} />
              <TextSwap id={paused > 0 ? 'paused' : 'active'}>
                {paused > 0 ? 'Paused' : 'Active'}
              </TextSwap>
            </span>
          </div>
          <p className={styles.label}>
            {months !== null || paused > 0 ? 'Next payment after the pause' : 'Next payment'}
          </p>
          <div className={styles.next}>
            <p aria-live="polite" className={styles.date}>
              <TextSwap id={dayText(day)}>{dayText(day)}</TextSwap>
              {', '}
              <TextSwap id={yearText(day)} className={styles.year}>
                {yearText(day)}
              </TextSwap>
            </p>
            <span className={styles.price}>{moneyText(price, currency)}</span>
          </div>
          {months === null ? (
            <div className={styles.actions}>
              <button
                type="button"
                aria-disabled={saving}
                onClick={() => (paused > 0 ? void save(0) : choose(choices[0] ?? 1))}
                className={paused > 0 ? styles.main : styles.quiet}
              >
                {paused > 0 ? (saving ? 'One moment…' : 'Resume now') : 'Pause membership'}
              </button>
            </div>
          ) : (
            <>
              <Chooser
                choices={choices}
                months={months}
                onChange={choose}
                nextCharge={nextCharge}
                price={price}
                currency={currency}
                still={still}
              />
              <div className={styles.actions}>
                <button type="button" onClick={() => choose(null)} className={styles.quiet}>
                  Keep plan
                </button>
                <button
                  type="button"
                  aria-disabled={saving}
                  onClick={() => void save(months)}
                  className={styles.main}
                >
                  {saving ? 'Pausing…' : `Pause ${monthsText(months)}`}
                </button>
              </div>
            </>
          )}
          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}
        </div>
      </motion.div>
    </section>
  );
}
