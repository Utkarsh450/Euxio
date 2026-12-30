import { useState } from 'react';
import { ChoiceSetting, demoPictures, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { BlackHole } from './black-hole.component';
import { blackHoleMeta } from './black-hole.meta';

const pictures = demoPictures
  .filter(({ id }) => ['peak', 'tulip', 'moon', 'dunes'].includes(id))
  .map(({ src, label }) => ({ src, alt: label }));
const looks = [
  { value: 'gold', label: 'Gold' },
  { value: 'ice', label: 'Ice' },
  { value: 'rose', label: 'Rose' },
] as const;
type Look = (typeof looks)[number]['value'];
const palettes = {
  gold: ['#fff4dc', '#ffb057', '#c43d0c'],
  ice: ['#f2fbff', '#7cc4ff', '#1b3fd1'],
  rose: ['#fff0f6', '#ff7fb2', '#a01263'],
} as const;

export function BlackHoleDemo() {
  const [look, setLook] = useState<Look>('gold');
  const [mass, setMass] = useState(1);
  return (
    <DemoStage
      name={blackHoleMeta.name}
      settings={
        <>
          <ChoiceSetting label="Dust" options={looks} value={look} onChange={setLook} />
          <RangeSetting
            label="Mass"
            min={0.5}
            max={1.8}
            step={0.1}
            unit="×"
            value={mass}
            onChange={setMass}
          />
        </>
      }
    >
      <BlackHole
        pictures={pictures}
        colors={palettes[look]}
        mass={mass}
        className="aspect-4/3 h-full max-h-56 max-w-full rounded-3xl shadow-xl @2xl:max-h-96"
      />
    </DemoStage>
  );
}
