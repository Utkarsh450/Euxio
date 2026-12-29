import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { EventCalendar } from './event-calendar.component';

const events = [
  { id: 'film', date: '2027-01-14', title: 'Film night', text: 'At eight', color: '#c92a4b' },
  { id: 'cake', date: '2027-01-14', title: 'Birthday', color: '#c2410c' },
  { id: 'lunch', date: '2027-02-10', title: 'Lunch', color: '#5b4be0' },
];
const setup = () =>
  render(<EventCalendar events={events} defaultMonth="2027-01-01" today="2027-01-12" />);
const day = () => screen.getByRole('button', { name: '14 January, Film night, Birthday' });

describe('EventCalendar', () => {
  it('opens a day with all its events, and gives the focus back on Escape', async () => {
    setup();
    await userEvent.click(day());
    const card = screen.getByRole('dialog', { name: 'Thursday, January 14' });
    expect(within(card).getByText('Film night')).toBeInTheDocument();
    expect(within(card).getByText('Birthday')).toBeInTheDocument();
    expect(within(card).getByRole('button', { name: 'Close' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(day()).toHaveFocus();
  });

  it('closes with its button and with a click next to it', async () => {
    setup();
    await userEvent.click(day());
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await userEvent.click(day());
    await userEvent.click(document.body);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('goes to other months', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByRole('table', { name: 'February 2027' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '10 February, Lunch' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(day()).toBeInTheDocument();
  });

  it('marks today', () => {
    setup();
    expect(screen.getByText('12')).toHaveAttribute('aria-current', 'date');
  });

  it('has no automatic accessibility violations, closed and open', async () => {
    const { container } = setup();
    expect((await axe.run(container)).violations).toEqual([]);
    await userEvent.click(day());
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
