import type { ComponentPropsWithoutRef } from 'react';

export interface TwoFactorProps extends Omit<ComponentPropsWithoutRef<'section'>, 'children'> {
  /** From your server: `otpauth://totp/…?secret=…`. The QR code is made from it, here in the browser. */
  setupUrl: string;
  /** Runs when the last digit is in. Throw an error to show its message and start over. */
  onVerify: (code: string, options: { signal: AbortSignal }) => void | Promise<void>;
  /** Whether it is on. Leave out to let the card keep track of it. */
  on?: boolean;
  defaultOn?: boolean;
  onOnChange?: (on: boolean) => void;
}
