import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { AgendaWidget } from './agenda-widget.component';

it('lists the events and marks the one that is on', async () => {
  const events = [
    { id: 'a', title: 'Review', from: 600, to: 660 },
    { id: 'b', title: 'Lunch', from: 720, to: 780 },
  ];
  const { container, rerender } = render(
    <AgendaWidget weekday="Friday" day={18} events={events} now={610} />,
  );
  const [review, lunch] = screen.getAllByRole('listitem');
  expect(review).toHaveTextContent('10:00 to 11:00, now');
  expect(lunch).not.toHaveTextContent('now');
  rerender(<AgendaWidget weekday="Friday" day={18} events={events} now={730} />);
  expect(lunch).toHaveTextContent('now');
  expect((await axe.run(container)).violations).toEqual([]);
});
