import { SplitBill } from '.';

const people = [
  { id: 'ana', name: 'Ana', items: [{ name: 'Soup', price: 8 }] },
  { id: 'ben', name: 'Ben', items: [{ name: 'Pie', price: 11 }] },
];

export function Example() {
  return <SplitBill place="Corner Café" people={people} shared={[{ name: 'Service', price: 3 }]} />;
}
