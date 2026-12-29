import type { ComponentPropsWithRef } from 'react';

export interface PassportPerson {
  surname: string;
  givenNames: string;
  /** As it is printed, for example "14 MAR 1994". */
  born: string;
  expires: string;
  number: string;
  /** The country on the cover, and its three letters. */
  country: string;
  countryCode: string;
  /** A picture. Without one, a simple portrait is drawn. */
  photo?: string;
}

export interface PassportStep {
  id: string;
  label: string;
  note?: string;
}

export interface PassportCheckProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  person: PassportPerson;
  steps: readonly PassportStep[];
  /** Throw an error to show its message and let people try again. */
  onVerify: (id: string, options: { signal: AbortSignal }) => void | Promise<void>;
  /** The button at the end. */
  onContinue?: () => void;
  continueLabel?: string;
  /** Any CSS color, for the cover. */
  cover?: string;
}
