import type { ComponentPropsWithRef } from 'react';

export interface BillItem {
  name: string;
  price: number;
}
export interface BillPerson {
  id: string;
  name: string;
  items: readonly BillItem[];
}

export interface SplitBillProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  /** Where the money goes, for example the name of a restaurant. */
  place: string;
  /** A short line below it, such as the table and the date. */
  note?: string;
  people: readonly BillPerson[];
  /** What everyone pays an equal part of: service, delivery, a shared starter. */
  shared?: readonly BillItem[];
  /** Turns an amount into text. */
  format?: (amount: number) => string;
  /** Runs with the ids of those who have torn off their part. Keep `people` and `shared` stable. */
  onPaidChange?: (paid: readonly string[]) => void;
  /** Shows the paper right away, without printing it. */
  defaultPrinted?: boolean;
}
