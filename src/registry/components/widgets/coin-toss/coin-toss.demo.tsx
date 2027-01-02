import { useState } from 'react';
import { DemoStage, fakeRequest, OutcomeSetting, RangeSetting } from '@/registry/demo-kit';
import { CoinToss } from './coin-toss.component';
import { coinTossMeta } from './coin-toss.meta';
import type { TossPerson } from './coin-toss.types';

const friends: readonly TossPerson[] = [
  { id: 'noa', name: 'Noa', color: '#ff8f5a' },
  { id: 'ravi', name: 'Ravi', color: '#5aa9ff' },
  { id: 'lena', name: 'Lena', color: '#b58cff' },
  { id: 'theo', name: 'Theo', color: '#57cf8c' },
];

export function CoinTossDemo() {
  const [amount, setAmount] = useState(20);
  const [fails, setFails] = useState(false);
  return (
    <DemoStage
      name={coinTossMeta.name}
      settings={
        <>
          <RangeSetting
            label="Dollars"
            min={5}
            max={100}
            step={5}
            value={amount}
            onChange={setAmount}
          />
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
        </>
      }
    >
      <CoinToss
        people={friends}
        amount={amount}
        onSend={async ({ person, signal }) => {
          await fakeRequest(signal, 900);
          if (fails) throw new Error(`${person.name} could not be paid. Here is your coin.`);
        }}
      />
    </DemoStage>
  );
}
