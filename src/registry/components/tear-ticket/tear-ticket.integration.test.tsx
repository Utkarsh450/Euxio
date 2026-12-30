import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { TearTicket } from './tear-ticket.component';
import { tickets } from './tear-ticket.demo.data';

it.each(Object.values(tickets))('prints a $look ticket that can be read', async (ticket) => {
  const { container } = render(<TearTicket ticket={ticket} />);
  for (const { value } of [...ticket.facts, ...ticket.stub]) {
    expect(screen.getByText(value)).toBeInTheDocument();
  }
  expect((await axe.run(container)).violations).toEqual([]);
});

it('comes off with the button, gets its stamp, and can be renewed', async () => {
  const onTornChange = vi.fn<(torn: boolean) => void>();
  render(<TearTicket ticket={tickets.flight} onTornChange={onTornChange} />);
  await userEvent.click(screen.getByRole('button', { name: 'Tear off' }));
  expect(screen.getByRole('status')).toHaveTextContent('Boarded');
  await userEvent.click(screen.getByRole('button', { name: 'New ticket' }));
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
  expect(onTornChange.mock.calls).toEqual([[true], [false]]);
});

it('leaves the decision to its owner', async () => {
  render(<TearTicket ticket={{ ...tickets.cinema, stamp: 'Used' }} torn />);
  expect(screen.getByRole('status')).toHaveTextContent('Used');
  await userEvent.click(screen.getByRole('button', { name: 'New ticket' }));
  expect(screen.getByRole('status')).toHaveTextContent('Used');
});
