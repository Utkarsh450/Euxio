import { useId } from 'react';
import { pricingCardsStyles as styles } from './pricing-cards.styles';
import type { Billing } from './pricing-cards.types';

interface BillingSwitchProps {
  value: Billing;
  saving: number;
  onChange: (billing: Billing) => void;
}

const options = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
] as const;

/** Real radio buttons: one tab stop, and the arrow keys work without extra code. */
export function BillingSwitch({ value, saving, onChange }: BillingSwitchProps) {
  const name = useId();
  return (
    <fieldset aria-label="Billing" className={styles.billing}>
      <span
        aria-hidden
        data-yearly={value === 'yearly' ? '' : undefined}
        className={styles.thumb}
      />
      {options.map((option) => (
        <label key={option.value} className={styles.option}>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className={styles.radio}
          />
          <span className="relative">{option.label}</span>
          {option.value === 'yearly' && saving > 0 && (
            <span className={`relative ${styles.saving}`}>
              <span className="sr-only">, save up to </span>
              <span aria-hidden>−</span>
              {saving}%
            </span>
          )}
        </label>
      ))}
    </fieldset>
  );
}
