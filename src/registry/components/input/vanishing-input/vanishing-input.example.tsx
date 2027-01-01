import { VanishingInput } from '.';

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

export function Example() {
  return <VanishingInput onSend={wait} placeholders={['Ask me']} />;
}
