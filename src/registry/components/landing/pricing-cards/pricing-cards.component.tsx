import { Check } from 'lucide-react';
import { useId, useState } from 'react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { BillingSwitch } from './pricing-cards.billing';
import { bestSaving, priceFormat } from './pricing-cards.price';
import { pricingCardsStyles as styles } from './pricing-cards.styles';
import type { PricingCardsProps } from './pricing-cards.types';

/** Plans with one switch for all prices. The digits roll, so it is clear what changed. */
export function PricingCards({
  plans,
  onChoose,
  billing: controlled,
  defaultBilling = 'monthly',
  onBillingChange,
  currency = 'USD',
  locale = 'en-US',
  className,
  ...props
}: PricingCardsProps) {
  const id = useId();
  const [own, setOwn] = useState(defaultBilling);
  const billing = controlled ?? own;
  const format = priceFormat(currency, locale);

  return (
    <div {...props} className={cn(styles.root, className)}>
      <BillingSwitch
        value={billing}
        saving={bestSaving(plans)}
        onChange={(next) => {
          setOwn(next);
          onBillingChange?.(next);
        }}
      />
      <ul className={styles.plans}>
        {plans.map((plan) => (
          <li key={plan.id} className={cn(styles.plan, plan.featured && styles.featured)}>
            <h3 id={`${id}-${plan.id}`} className={styles.name}>
              {plan.name}
            </h3>
            <p className={styles.text}>{plan.text}</p>
            <p className={styles.price}>
              <RollingNumber value={plan[billing]} format={format} className={styles.amount} />
              <span className={styles.per}>a month</span>
            </p>
            {/* Always one line, so the cards keep their size when the billing changes. */}
            <p className={styles.billed}>{plan[billing] > 0 ? `Paid ${billing}` : '\u00a0'}</p>
            <ul className={styles.features}>
              {plan.features.map((feature) => (
                <li key={feature} className={styles.feature}>
                  <Check aria-hidden className={styles.tick} />
                  {feature}
                </li>
              ))}
            </ul>
            <button
              type="button"
              aria-describedby={`${id}-${plan.id}`}
              onClick={() => onChoose(plan.id, billing)}
              className={cn(styles.action, plan.featured && styles.featuredAction)}
            >
              {plan.action}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
