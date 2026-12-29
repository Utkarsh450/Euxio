import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { NotificationPile } from './notification-pile.component';

const messages = ['One', 'Two', 'Three'].map((title) => ({ id: title, title, text: 'Hello' }));
const dismiss = (name: string) => screen.getByRole('button', { name: `Dismiss ${name}` });

function Inbox() {
  const [items, setItems] = useState(messages);
  return (
    <NotificationPile
      items={items}
      onDismiss={(id) => setItems((now) => now.filter((item) => item.id !== id))}
    />
  );
}

const row = (name: string) => screen.getByText(name).closest('li');

describe('NotificationPile', () => {
  it('only reaches the top message until the pile is open', async () => {
    render(<Inbox />);
    expect(row('One')).not.toHaveAttribute('inert');
    expect(row('Two')).toHaveAttribute('inert');
    const more = screen.getByRole('button', { name: 'Show all 3' });
    await userEvent.click(more);
    expect(more).toHaveAttribute('aria-expanded', 'true');
    expect(more).toHaveTextContent('Show less');
    expect(row('Three')).not.toHaveAttribute('inert');
  });

  it('dismisses messages one after the other with the keyboard, down to the empty text', async () => {
    render(<Inbox />);
    await userEvent.click(screen.getByRole('button', { name: 'Show all 3' }));
    dismiss('Two').focus();
    await userEvent.keyboard('{Enter}');
    expect(dismiss('Three')).toHaveFocus();
    await waitFor(() => expect(screen.queryByText('Two')).not.toBeInTheDocument());
    await userEvent.keyboard('{Enter}');
    expect(dismiss('One')).toHaveFocus();
    expect(screen.queryByRole('button', { name: /^Show/ })).not.toBeInTheDocument();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText('You are all caught up')).toHaveFocus();
  });

  it('has no automatic accessibility violations, closed and open', async () => {
    const { container } = render(<Inbox />);
    expect((await axe.run(container)).violations).toEqual([]);
    await userEvent.click(screen.getByRole('button', { name: 'Show all 3' }));
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
