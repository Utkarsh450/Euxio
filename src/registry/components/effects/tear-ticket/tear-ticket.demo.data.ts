import type { Ticket } from './tear-ticket.types';

export const tickets = {
  flight: {
    look: 'flight',
    company: 'Northwind Air',
    number: 'NW 482',
    from: { name: 'JFK', detail: 'New York', time: '18:40' },
    to: { name: 'LIS', detail: 'Lisbon', time: '06:35' },
    duration: '6 h 55 min',
    facts: [
      { label: 'Passenger', value: 'Mina Park' },
      { label: 'Gate', value: 'C07' },
      { label: 'Boarding', value: '17:55' },
    ],
    stub: [{ label: 'Seat', value: '14A' }],
    code: 'NW482-14A',
  },
  train: {
    look: 'train',
    company: 'Coast Line',
    number: 'No. 1207',
    from: { name: 'Lisbon', detail: 'Oriente, platform 4', time: '09:09' },
    to: { name: 'Porto', detail: 'Campanhã', time: '12:21' },
    duration: '3 h 12 min',
    facts: [
      { label: 'Class', value: 'Second' },
      { label: 'Date', value: '14 May' },
    ],
    stub: [
      { label: 'Coach', value: '6' },
      { label: 'Seat', value: '41' },
    ],
    code: 'CL1207-6-41',
  },
  concert: {
    look: 'concert',
    title: 'Slow Star',
    by: 'The Petals, live',
    picture: '/art/bloom.webp',
    facts: [
      { label: 'Date', value: 'Fri 12 Jun' },
      { label: 'Doors', value: '19:30' },
      { label: 'Place', value: 'Harbor Hall' },
    ],
    stub: [{ label: 'Row', value: 'F 22' }],
    code: 'PETALS-F22',
  },
  cinema: {
    look: 'cinema',
    title: 'The Last Lighthouse',
    by: 'Adventure, 118 min',
    facts: [
      { label: 'Screen', value: '3' },
      { label: 'Date', value: '2 Nov' },
      { label: 'Starts', value: '20:15' },
    ],
    stub: [{ label: 'Seat', value: 'H 9' }],
    code: 'LIGHTHOUSE-H9',
  },
} as const satisfies Record<string, Ticket>;
