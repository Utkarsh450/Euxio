import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting, SelectSetting } from '@/registry/demo-kit';
import { FoilCard } from './foil-card.component';
import { foilCardMeta } from './foil-card.meta';

const foils = [
  { value: 'rainbow', label: 'Rainbow' },
  { value: 'gold', label: 'Gold' },
  { value: 'silver', label: 'Silver' },
  { value: 'aurora', label: 'Aurora' },
] as const;
const patterns = [
  { value: 'waves', label: 'Waves' },
  { value: 'rays', label: 'Rays' },
  { value: 'grid', label: 'Grid' },
] as const;

export function FoilCardDemo() {
  const [foil, setFoil] = useState<(typeof foils)[number]['value']>('rainbow');
  const [pattern, setPattern] = useState<(typeof patterns)[number]['value']>('waves');
  const [shine, setShine] = useState(0.8);
  return (
    <DemoStage
      name={foilCardMeta.name}
      settings={
        <>
          <SelectSetting label="Foil" options={foils} value={foil} onChange={setFoil} />
          <ChoiceSetting label="Pattern" options={patterns} value={pattern} onChange={setPattern} />
          <RangeSetting
            label="Shine"
            min={0.2}
            max={1}
            step={0.1}
            value={shine}
            onChange={setShine}
          />
        </>
      }
    >
      <FoilCard
        foil={foil}
        pattern={pattern}
        shine={shine}
        className="w-full max-w-72 @2xl:max-w-md @2xl:rounded-3xl"
      >
        <div className="flex size-full flex-col justify-between p-5 text-shadow-[0_0_1px_rgb(0_0_0/0.6),0_1px_4px_rgb(0_0_0/0.8)] @2xl:p-7">
          <p className="flex justify-between text-sm font-medium @2xl:text-base">
            <span>Northwind Club</span>
            <span>Founder</span>
          </p>
          <div>
            <p className="font-mono text-base tracking-[0.14em] @2xl:text-xl">0042 · 2027</p>
            <p className="mt-1 text-sm @2xl:text-base">Mina Park</p>
          </div>
        </div>
      </FoilCard>
    </DemoStage>
  );
}
