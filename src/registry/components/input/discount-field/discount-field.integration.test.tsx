import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { DiscountField } from './discount-field.component';

function Example() {
  const [code, setCode] = useState<string | null>(null);
  return (
    <DiscountField
      discount={code ? { code, label: '10% off' } : null}
      onRemove={() => setCode(null)}
      onApply={async (next) => {
        await Promise.resolve();
        if (next !== 'HELLO10') throw new Error('Not valid');
        setCode(next);
      }}
    />
  );
}
const field = () => screen.getByRole('textbox', { name: 'Discount code' });

describe('DiscountField', () => {
  it('applies a code, then takes it off again', async () => {
    render(<Example />);
    await userEvent.type(field(), 'hello10{Enter}');
    const remove = await screen.findByRole('button', { name: 'Remove HELLO10' });
    expect(remove).toHaveFocus();
    expect(screen.getByText('10% off')).toBeVisible();
    await userEvent.click(remove);
    expect(field()).toHaveFocus();
    expect(field()).toHaveValue('');
  });

  it('keeps a wrong code so it can be corrected', async () => {
    render(<Example />);
    await userEvent.type(field(), 'HELO10{Enter}');
    expect(await screen.findByText('Not valid')).toBeVisible();
    expect(field()).toHaveValue('HELO10');
    expect(field()).toHaveFocus();
    await userEvent.type(field(), 'X');
    expect(screen.queryByText('Not valid')).not.toBeInTheDocument();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Example />);
    expect((await axe.run(container)).violations).toEqual([]);
    await userEvent.type(field(), 'HELLO10{Enter}');
    await screen.findByRole('button', { name: 'Remove HELLO10' });
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
