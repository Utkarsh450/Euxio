import type { BillItem, BillPerson } from './split-bill.types';

export const friends: readonly BillPerson[] = [
  {
    id: 'mira',
    name: 'Mira',
    items: [
      { name: 'Mushroom pasta', price: 16.5 },
      { name: 'Lemonade', price: 4.2 },
    ],
  },
  {
    id: 'jonas',
    name: 'Jonas',
    items: [
      { name: 'Grilled trout', price: 21 },
      { name: 'Iced tea', price: 3.8 },
    ],
  },
  {
    id: 'aiko',
    name: 'Aiko',
    items: [
      { name: 'Tomato soup', price: 9.4 },
      { name: 'Plum cake', price: 6.5 },
    ],
  },
  { id: 'sam', name: 'Sam', items: [{ name: 'Falafel bowl', price: 13.9 }] },
];

export const extras: readonly BillItem[] = [
  { name: 'Bread', price: 5 },
  { name: 'Service', price: 9.5 },
];
