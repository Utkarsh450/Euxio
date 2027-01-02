import type { BillItem, BillPerson } from './split-bill.types';

export interface Share {
  person: BillPerson;
  /** What falls on this person of everything that is shared. */
  extra: number;
  total: number;
}

const cents = (items: readonly BillItem[]) =>
  items.reduce((sum, { price }) => sum + Math.round(price * 100), 0);

/** Counts in whole cents, so the parts always add up to the bill. The first ones take what is left over. */
export function sharesOf(people: readonly BillPerson[], shared: readonly BillItem[]): Share[] {
  const together = cents(shared);
  const each = Math.floor(together / Math.max(1, people.length));
  const over = together - each * people.length;
  return people.map((person, index) => {
    const extra = each + (index < over ? 1 : 0);
    return { person, extra: extra / 100, total: (cents(person.items) + extra) / 100 };
  });
}

/** What is still to pay. */
export const leftOf = (shares: readonly Share[], paid: readonly string[]) =>
  shares.reduce(
    (sum, { person, total }) => (paid.includes(person.id) ? sum : sum + Math.round(total * 100)),
    0,
  ) / 100;
