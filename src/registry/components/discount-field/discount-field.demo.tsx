import { useState } from 'react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { DemoStage, fakeRequest, OutcomeSetting } from '@/registry/demo-kit';
import { DiscountField } from './discount-field.component';
import { discountFieldMeta } from './discount-field.meta';

const PRICE = 80;
const codes = new Map([
  ['HELLO10', 10],
  ['TEAM25', 25],
]);
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const price = (value: number) => money.format(value);

export function DiscountFieldDemo() {
  const [code, setCode] = useState<string | null>(null);
  const [fails, setFails] = useState(false);
  const percent = code ? (codes.get(code) ?? 0) : 0;

  return (
    <DemoStage
      enlarge="center"
      name={discountFieldMeta.name}
      settings={<OutcomeSetting fails={fails} onFailsChange={setFails} />}
    >
      <div className="w-80 max-w-full rounded-3xl border border-border bg-card p-5 text-card-foreground">
        <p className="mb-4 flex justify-between text-sm">
          <span className="text-muted-foreground">Team plan, 5 seats</span>
          {price(PRICE)}
        </p>
        <DiscountField
          discount={code ? { code, label: `${percent}% off` } : null}
          onRemove={() => setCode(null)}
          onApply={async (next, { signal }) => {
            await fakeRequest(signal, 900);
            if (fails) throw new Error('Could not check the code. Try again.');
            if (!codes.has(next)) throw new Error('That code is not valid.');
            setCode(next);
          }}
        />
        <p className="mt-2 flex items-center justify-between border-t border-border pt-4">
          <span className="text-sm">Total</span>
          <RollingNumber
            value={PRICE * (1 - percent / 100)}
            format={price}
            className="text-3xl font-semibold"
          />
        </p>
        <p className="mt-3 text-xs text-muted-foreground">Try HELLO10 or TEAM25</p>
      </div>
    </DemoStage>
  );
}
