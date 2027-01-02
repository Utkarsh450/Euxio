import { useMemo, useState } from 'react';
import { DemoStage, RangeSetting, SwitchSetting } from '@/registry/demo-kit';
import { SplitBill } from './split-bill.component';
import { extras, friends } from './split-bill.demo.data';
import { splitBillMeta } from './split-bill.meta';

const none: typeof extras = [];

export function SplitBillDemo() {
  const [count, setCount] = useState(3);
  const [isShared, setIsShared] = useState(true);
  const guests = useMemo(() => friends.slice(0, count), [count]);
  return (
    <DemoStage
      name={splitBillMeta.name}
      settings={
        <>
          <RangeSetting label="People" min={2} max={4} step={1} value={count} onChange={setCount} />
          <SwitchSetting
            label="Share bread and service"
            checked={isShared}
            onChange={setIsShared}
          />
        </>
      }
    >
      <div className="flex h-full w-80 max-w-full items-start">
        <SplitBill
          key={count}
          place="Olive & Ash"
          note="Table 7"
          people={guests}
          shared={isShared ? extras : none}
        />
      </div>
    </DemoStage>
  );
}
