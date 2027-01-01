import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { PricingCards } from './pricing-cards.component';
import type { Billing } from './pricing-cards.types';

const plans = [
  {
    id: 'solo',
    name: 'Solo',
    text: 'For one.',
    monthly: 0,
    yearly: 0,
    features: ['Three lists'],
    action: 'Start free',
  },
  {
    id: 'home',
    name: 'Home',
    text: 'For all.',
    monthly: 6,
    yearly: 4.5,
    features: ['Every list'],
    action: 'Try it',
    featured: true,
  },
];

it('changes every price at once, and tells which plan and billing were chosen', async () => {
  const user = userEvent.setup();
  const onChoose = vi.fn<(plan: string, billing: Billing) => void>();
  const { container } = render(<PricingCards plans={plans} onChoose={onChoose} />);
  expect(screen.getByText('$6')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Try it' }));
  expect(onChoose).toHaveBeenLastCalledWith('home', 'monthly');
  await user.click(screen.getByRole('radio', { name: /Yearly.*25%/ }));
  expect(screen.getByText('$4.50')).toBeInTheDocument();
  expect(screen.getByText('Paid yearly')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Try it' }));
  expect(onChoose).toHaveBeenLastCalledWith('home', 'yearly');
  expect((await axe.run(container)).violations).toEqual([]);
});

it('leaves the billing to you when you pass it', async () => {
  const onBillingChange = vi.fn<(billing: Billing) => void>();
  render(
    <PricingCards
      plans={plans}
      onChoose={() => {}}
      billing="monthly"
      onBillingChange={onBillingChange}
    />,
  );
  await userEvent.click(screen.getByRole('radio', { name: /Yearly/ }));
  expect(onBillingChange).toHaveBeenCalledExactlyOnceWith('yearly');
  expect(screen.getByRole('radio', { name: 'Monthly' })).toBeChecked();
});
