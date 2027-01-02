import type { ComponentPropsWithRef } from 'react';

export interface TossPerson {
  id: string;
  name: string;
  /** Of the face. Any CSS color. */
  color: string;
}

export interface CoinTossProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  /** Two to five. Keep the list stable between renders. */
  people: readonly TossPerson[];
  amount: number;
  /** Turns the amount into text. It is struck into the coin, so short is better. */
  format?: (amount: number) => string;
  /** Runs when someone has caught the coin. Throw an error, and they spit it out again. */
  onSend: (send: {
    person: TossPerson;
    amount: number;
    signal: AbortSignal;
  }) => void | Promise<void>;
  label?: string;
}
