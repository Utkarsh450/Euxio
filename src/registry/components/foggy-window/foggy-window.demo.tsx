import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { FoggyWindow } from './foggy-window.component';
import { foggyWindowMeta } from './foggy-window.meta';

const pictures = [
  { value: 'bloom', label: 'Bloom', alt: 'A star of colorful threads' },
  { value: 'peak', label: 'Peak', alt: 'A pink mountain' },
  { value: 'dunes', label: 'Dunes', alt: 'Colorful paper hills' },
] as const;
type Picture = (typeof pictures)[number]['value'];
const waters = [
  { value: 'on', label: 'Drops' },
  { value: 'off', label: 'Dry' },
] as const;

export function FoggyWindowDemo() {
  const [name, setName] = useState<Picture>('bloom');
  const [brush, setBrush] = useState(58);
  const [heal, setHeal] = useState(12);
  const [water, setWater] = useState<(typeof waters)[number]['value']>('on');
  const picture = pictures.find(({ value }) => value === name) ?? pictures[0];
  return (
    <DemoStage
      name={foggyWindowMeta.name}
      tryOut="sweep"
      settings={
        <>
          <ChoiceSetting label="Picture" options={pictures} value={name} onChange={setName} />
          <RangeSetting
            label="Brush"
            min={20}
            max={120}
            step={2}
            unit=" px"
            value={brush}
            onChange={setBrush}
          />
          <RangeSetting
            label="Fog returns"
            min={0}
            max={30}
            step={1}
            unit=" s"
            value={heal}
            onChange={setHeal}
          />
          <ChoiceSetting label="Water" options={waters} value={water} onChange={setWater} />
        </>
      }
    >
      <FoggyWindow
        src={`/art/${picture.value}.webp`}
        alt={picture.alt}
        brush={brush}
        heal={heal}
        drops={water === 'on'}
        className="aspect-4/3 w-60 rounded-3xl shadow-lg @2xl:w-md"
      />
    </DemoStage>
  );
}
