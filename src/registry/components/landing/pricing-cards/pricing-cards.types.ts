import type { ComponentPropsWithoutRef } from 'react';

export type Billing = 'monthly' | 'yearly';

export interface PricingPlan {
  id: string;
  name: string;
  /** Who it is for, in one line. */
  text: string;
  /** The price of one month, when paid every month. */
  monthly: number;
  /** The price of one month, when paid for a year. */
  yearly: number;
  features: readonly string[];
  /** The words on the button. */
  action: string;
  /** Stands out from the others. Best for one plan only. */
  featured?: boolean;
}

export interface PricingCardsProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  plans: readonly PricingPlan[];
  onChoose: (planId: string, billing: Billing) => void;
  billing?: Billing;
  defaultBilling?: Billing;
  onBillingChange?: (billing: Billing) => void;
  /** Such as `USD`, `EUR` or `INR`. */
  currency?: string;
  /** How prices are written. */
  locale?: string;
}
