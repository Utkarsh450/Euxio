import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { ZenGarden } from './zen-garden.component';
import { zenGardenMeta } from './zen-garden.meta';

const sands = [
  { value: 'dune', label: 'Dune', color: '#ecdfc8' },
  { value: 'rose', label: 'Rose', color: '#f0d3cd' },
  { value: 'ash', label: 'Ash', color: '#d9dcdf' },
] as const;
type Sand = (typeof sands)[number]['value'];

export function ZenGardenDemo() {
  const [sand, setSand] = useState<Sand>('dune');
  const [teeth, setTeeth] = useState(6);
  const [gap, setGap] = useState(9);
  const look = sands.find(({ value }) => value === sand) ?? sands[0];
  return (
    <DemoStage
      fill
      name={zenGardenMeta.name}
      tryOut="sweep"
      settings={
        <>
          <ChoiceSetting label="Sand" options={sands} value={sand} onChange={setSand} />
          <RangeSetting
            label="Teeth"
            min={2}
            max={12}
            step={1}
            unit=""
            value={teeth}
            onChange={setTeeth}
          />
          <RangeSetting
            label="Gap"
            min={6}
            max={16}
            step={1}
            unit=" px"
            value={gap}
            onChange={setGap}
          />
        </>
      }
    >
      <ZenGarden sand={look.color} teeth={teeth} gap={gap} className="size-full">
        <BackdropWords title="Breathe" text="Move to rake, click to set a stone" />
      </ZenGarden>
    </DemoStage>
  );
}
