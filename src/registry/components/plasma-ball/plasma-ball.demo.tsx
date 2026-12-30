import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { PlasmaBall } from './plasma-ball.component';
import { plasmaBallMeta } from './plasma-ball.meta';

const looks = [
  { value: 'violet', label: 'Violet' },
  { value: 'storm', label: 'Storm' },
  { value: 'ember', label: 'Ember' },
] as const;
type Look = (typeof looks)[number]['value'];
const palettes = {
  violet: ['#fff1ff', '#c65cff', '#4b2bff'],
  storm: ['#f0fbff', '#4fb4ff', '#1237d6'],
  ember: ['#fff6e0', '#ff8a3c', '#c01f3a'],
} as const;

export function PlasmaBallDemo() {
  const [look, setLook] = useState<Look>('violet');
  const [bolts, setBolts] = useState(7);
  return (
    <DemoStage
      name={plasmaBallMeta.name}
      settings={
        <>
          <ChoiceSetting label="Gas" options={looks} value={look} onChange={setLook} />
          <RangeSetting label="Bolts" min={1} max={10} step={1} value={bolts} onChange={setBolts} />
        </>
      }
    >
      <PlasmaBall
        colors={palettes[look]}
        bolts={bolts}
        className="h-full max-h-60 cursor-pointer @2xl:max-h-104"
      />
    </DemoStage>
  );
}
