import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { expect, it } from 'vitest';
import { WaterWidget } from './water-widget.component';

function Example() {
  const [amount, setAmount] = useState(1500);
  return <WaterWidget amount={amount} goal={2000} glass={500} onAmountChange={setAmount} />;
}

it('adds a glass, and starts again after the goal', async () => {
  const { container } = render(<Example />);
  const water = screen.getByRole('button', { name: /add 500 milliliters/ });
  await userEvent.click(water);
  expect(water).toHaveAccessibleName(/2\.0.*Goal reached/);
  await userEvent.click(water);
  expect(water).toHaveAccessibleName(/0\.0/);
  expect((await axe.run(container)).violations).toEqual([]);
});
