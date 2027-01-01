import { OneTimeCode } from '.';

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

export function Example() {
  return <OneTimeCode length={4} onComplete={wait} />;
}
