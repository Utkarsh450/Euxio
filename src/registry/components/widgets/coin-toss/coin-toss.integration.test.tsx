import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { CoinToss } from './coin-toss.component';
import type { CoinTossProps } from './coin-toss.types';

const people = [
  { id: 'ana', name: 'Ana', color: '#ff8f5a' },
  { id: 'ben', name: 'Ben', color: '#5aa9ff' },
];

// jsdom draws nothing, so this is also how it works where the browser cannot.
it('pays with a press, and adds up what someone got', async () => {
  const onSend = vi.fn<CoinTossProps['onSend']>();
  const { container } = render(<CoinToss people={people} amount={5} onSend={onSend} />);
  expect((await axe.run(container)).violations).toEqual([]);
  fireEvent.click(screen.getByRole('button', { name: 'Send $5 to Ana' }));
  expect(await screen.findByText('Ana got $5')).toBeInTheDocument();
  expect(onSend.mock.calls[0]?.[0]).toMatchObject({ person: people[0], amount: 5 });
  fireEvent.click(screen.getByRole('button', { name: 'Send $5 to Ana' }));
  expect(await screen.findByText('+$10')).toBeInTheDocument();
});

it('says when a payment failed, and gives nothing', async () => {
  const onSend = vi.fn<CoinTossProps['onSend']>().mockRejectedValue(new Error('Card declined'));
  render(<CoinToss people={people} amount={5} onSend={onSend} />);
  fireEvent.click(screen.getByRole('button', { name: 'Send $5 to Ben' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Card declined');
  expect(screen.queryByText('+$5')).toBeNull();
});
