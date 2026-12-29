import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { BlindsPicture } from './blinds-picture.component';
import { blindsPictureMeta } from './blinds-picture.meta';

const pairs = [
  { value: 'hills', label: 'Hills', front: 'dunes', back: 'peak', alt: 'Colorful paper hills' },
  {
    value: 'threads',
    label: 'Threads',
    front: 'bloom',
    back: 'ink',
    alt: 'A star of colorful threads',
  },
] as const;
const directions = [
  { value: 'vertical', label: 'Upright' },
  { value: 'horizontal', label: 'Lying' },
] as const;

export function BlindsPictureDemo() {
  const [name, setName] = useState<(typeof pairs)[number]['value']>('hills');
  const [direction, setDirection] = useState<(typeof directions)[number]['value']>('vertical');
  const [slats, setSlats] = useState(14);
  const pair = pairs.find(({ value }) => value === name) ?? pairs[0];
  return (
    <DemoStage
      name={blindsPictureMeta.name}
      tryOut="sweep"
      settings={
        <>
          <ChoiceSetting label="Pictures" options={pairs} value={name} onChange={setName} />
          <ChoiceSetting
            label="Slats"
            options={directions}
            value={direction}
            onChange={setDirection}
          />
          <RangeSetting
            label="Count"
            min={4}
            max={30}
            step={1}
            unit=""
            value={slats}
            onChange={setSlats}
          />
        </>
      }
    >
      <BlindsPicture
        front={`/art/${pair.front}.webp`}
        back={`/art/${pair.back}.webp`}
        alt={pair.alt}
        slats={slats}
        direction={direction}
        className="aspect-4/3 w-60 @2xl:w-lg"
      />
    </DemoStage>
  );
}
