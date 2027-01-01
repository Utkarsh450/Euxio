export interface Deal {
  id: string;
  /** The big number or word on the picture. */
  price: string;
  /** What the price stands for, for people who can't see how the card is laid out. */
  priceNote: string;
  title: string;
  text: string;
  points: readonly string[];
  picture: string;
  action: { label: string; to: string };
  /** First and last day, as 2027-01-31. Leave the last day out while the end is open. */
  from?: string;
  until?: string;
}
