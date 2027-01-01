import { TwoFactor } from '.';

export function Example() {
  return <TwoFactor setupUrl="otpauth://totp/a?secret=JBSWY3DP" onVerify={() => {}} />;
}
