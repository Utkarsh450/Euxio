import { useState } from 'react';
import { ChoiceSetting, demoPictures, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { BurnAway } from './burn-away.component';
import { burnAwayMeta } from './burn-away.meta';

const pictures = demoPictures
  .filter(({ id }) => ['tulip', 'dunes', 'moon', 'peak'].includes(id))
  .map(({ src, label }) => ({ src, alt: label }));
const looks = [
  { value: 'fire', label: 'Fire' },
  { value: 'gas', label: 'Gas' },
  { value: 'copper', label: 'Copper' },
] as const;
type Look = (typeof looks)[number]['value'];
const palettes = {
  fire: ['#fff3c4', '#ff9a2e', '#e8320a'],
  gas: ['#eafcff', '#4db8ff', '#2b3cff'],
  copper: ['#f0ffe8', '#3ee6a0', '#0a8f7a'],
} as const;

export function BurnAwayDemo() {
  const [look, setLook] = useState<Look>('fire');
  const [ragged, setRagged] = useState(1);
  const [duration, setDuration] = useState(2.6);
  return (
    <DemoStage
      name={burnAwayMeta.name}
      settings={
        <>
          <ChoiceSetting label="Flame" options={looks} value={look} onChange={setLook} />
          <RangeSetting
            label="Torn edge"
            min={0}
            max={1.6}
            step={0.1}
            unit="×"
            value={ragged}
            onChange={setRagged}
          />
          <RangeSetting
            label="Burns for"
            min={1}
            max={5}
            step={0.2}
            unit="s"
            value={duration}
            onChange={setDuration}
          />
        </>
      }
    >
      <BurnAway
        pictures={pictures}
        colors={palettes[look]}
        ragged={ragged}
        duration={duration}
        className="aspect-4/3 h-full max-h-56 max-w-full rounded-3xl shadow-xl @2xl:max-h-96"
      />
    </DemoStage>
  );
}
