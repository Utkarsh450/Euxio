import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { WaterPicture } from './water-picture.component';
import { waterPictureMeta } from './water-picture.meta';

const pictures = [
  { value: 'flower', label: 'Flower', src: '/art/flower.webp', alt: 'A flower, close up' },
  { value: 'peak', label: 'Peak', src: '/art/peak.webp', alt: 'A pink mountain' },
  { value: 'dunes', label: 'Dunes', src: '/art/dunes.webp', alt: 'Sand dunes' },
] as const;
type Picture = (typeof pictures)[number]['value'];

export function WaterPictureDemo() {
  const [picture, setPicture] = useState<Picture>('dunes');
  const [strength, setStrength] = useState(1);
  const [speed, setSpeed] = useState(1);
  const shown = pictures.find(({ value }) => value === picture) ?? pictures[0];
  return (
    <DemoStage
      name={waterPictureMeta.name}
      settings={
        <>
          <ChoiceSetting label="Picture" options={pictures} value={picture} onChange={setPicture} />
          <RangeSetting
            label="Strength"
            min={0}
            max={2.5}
            step={0.1}
            unit="×"
            value={strength}
            onChange={setStrength}
          />
          <RangeSetting
            label="Swell"
            min={0}
            max={4}
            step={0.1}
            unit="×"
            value={speed}
            onChange={setSpeed}
          />
        </>
      }
    >
      <WaterPicture
        src={shown.src}
        alt={shown.alt}
        strength={strength}
        speed={speed}
        className="aspect-4/3 h-full max-h-56 max-w-full cursor-pointer rounded-3xl shadow-xl @2xl:max-h-96"
      />
    </DemoStage>
  );
}
