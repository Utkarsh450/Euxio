import { motion } from 'motion/react';
import { useId } from 'react';
import type { IsoDay } from '@/registry/core/dates';
import { instant, spring } from '@/registry/core/motion';
import { RollingNumber } from '@/registry/core/rolling-number';
import { moneyText, monthsFrom, monthsText } from './pause-plan.months';
import { pausePlanStyles as styles } from './pause-plan.styles';

interface ChooserProps {
  choices: readonly number[];
  months: number;
  onChange: (months: number) => void;
  nextCharge: IsoDay;
  price: number;
  currency: string;
  still: boolean;
}

/** How long, and what that does to the next months. */
export function Chooser({
  choices,
  months,
  onChange,
  nextCharge,
  price,
  currency,
  still,
}: ChooserProps) {
  const id = useId();
  const money = (amount: number) => moneyText(amount, currency);
  return (
    <>
      <fieldset className={styles.choices}>
        <legend className="sr-only">Length of the pause</legend>
        {choices.map((choice) => (
          <label key={choice} className={styles.choice}>
            <input
              type="radio"
              name={id}
              checked={choice === months}
              onChange={() => onChange(choice)}
              className="sr-only"
            />
            {choice === months && (
              <motion.span
                layoutId={id}
                transition={still ? instant : spring}
                className={styles.chosen}
              />
            )}
            <span className="relative">{monthsText(choice)}</span>
          </label>
        ))}
      </fieldset>
      <ol aria-label="Next months" className={styles.months}>
        {monthsFrom(nextCharge, months, Math.max(...choices) + 2).map(({ day, name, state }) => (
          <li key={day} data-state={state} className={styles.month}>
            <span className={styles.monthName}>{name}</span>
            <span>{state === 'skipped' ? money(0) : money(price)}</span>
          </li>
        ))}
      </ol>
      <p className={styles.saving}>
        You won’t be charged <RollingNumber value={price * months} format={money} />
      </p>
    </>
  );
}
