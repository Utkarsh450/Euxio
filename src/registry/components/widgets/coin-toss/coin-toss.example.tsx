import { CoinToss } from '.';

const people = [
  { id: 'ana', name: 'Ana', color: '#ff8f5a' },
  { id: 'ben', name: 'Ben', color: '#5aa9ff' },
];
const send = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

export function Example() {
  return <CoinToss people={people} amount={5} onSend={send} />;
}
