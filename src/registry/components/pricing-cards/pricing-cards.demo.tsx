import { useState } from 'react';
import { ChoiceSetting, DemoStage } from '@/registry/demo-kit';
import { PricingCards } from './pricing-cards.component';
import { pricingCardsMeta } from './pricing-cards.meta';

const currencies = [
  { value: 'USD', label: '$' },
  { value: 'EUR', label: '€' },
  { value: 'INR', label: '₹' },
] as const;
type Currency = (typeof currencies)[number]['value'];
const rate = { USD: 1, EUR: 1, INR: 80 } as const;
const locales = { USD: 'en-US', EUR: 'en-IE', INR: 'en-IN' } as const;

/** Plans of a made-up app for shared shopping lists. */
const plans = [
  {
    id: 'solo',
    name: 'Solo',
    text: 'For your own kitchen.',
    monthly: 0,
    yearly: 0,
    features: ['Three lists', 'Works offline'],
    action: 'Start free',
  },
  {
    id: 'home',
    name: 'Home',
    text: 'For everyone at your table.',
    monthly: 6,
    yearly: 4.5,
    features: ['Unlimited lists', 'Up to six people', 'Recipes to lists'],
    action: 'Try Home',
    featured: true,
  },
  {
    id: 'cafe',
    name: 'Café',
    text: 'For a kitchen with a team.',
    monthly: 24,
    yearly: 19,
    features: ['Everything in Home', 'Orders to suppliers'],
    action: 'Try Café',
  },
];

export function PricingCardsDemo() {
  const [currency, setCurrency] = useState<Currency>('USD');
  const [chosen, setChosen] = useState('');
  return (
    <DemoStage
      name={pricingCardsMeta.name}
      settings={
        <ChoiceSetting
          label="Currency"
          options={currencies}
          value={currency}
          onChange={setCurrency}
        />
      }
    >
      <div className="max-h-full w-full max-w-3xl overflow-y-auto p-1 pt-10 @2xl:pt-1">
        <h2 className="sr-only">Plans</h2>
        <PricingCards
          plans={plans.map((plan) => ({
            ...plan,
            monthly: plan.monthly * rate[currency],
            yearly: plan.yearly * rate[currency],
          }))}
          currency={currency}
          locale={locales[currency]}
          onChoose={(plan, billing) => setChosen(`${plan}, ${billing}`)}
        />
        <output className="sr-only">{chosen && `Chosen: ${chosen}`}</output>
      </div>
    </DemoStage>
  );
}
