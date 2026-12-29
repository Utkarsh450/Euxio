import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { expect, it } from 'vitest';
import { OrderWidget } from './order-widget.component';

function Example() {
  const [amount, setAmount] = useState(1);
  return (
    <OrderWidget
      name="Cappuccino"
      detail="160 ml"
      picture={<svg />}
      price={550}
      amount={amount}
      onAmountChange={setAmount}
      max={2}
    />
  );
}

it('changes the amount and the price, within the limits', async () => {
  const { container } = render(<Example />);
  const more = screen.getByRole('button', { name: 'One more' });
  await userEvent.click(more);
  await userEvent.click(more);
  expect(screen.getByRole('status', { name: 'Amount' })).toHaveTextContent('2');
  expect(screen.getByText('$11.00')).toBeInTheDocument();
  expect(more).toHaveAttribute('aria-disabled', 'true');
  expect((await axe.run(container)).violations).toEqual([]);
});
