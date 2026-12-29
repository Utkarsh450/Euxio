import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { MagnetField } from './magnet-field.component';
import { magnetFieldMeta } from './magnet-field.meta';

const looks = [
  {
    value: 'classic',
    label: 'Classic',
    color: 'linear-gradient(90deg,#ff3d5a 50%,#2f7bff 50%)',
    north: '#ff3d5a',
    south: '#2f7bff',
  },
  {
    value: 'mint',
    label: 'Mint',
    color: 'linear-gradient(90deg,#00b894 50%,#8b5cf6 50%)',
    north: '#00b894',
    south: '#8b5cf6',
  },
  {
    value: 'sunset',
    label: 'Sunset',
    color: 'linear-gradient(90deg,#ff8a1f 50%,#e0368c 50%)',
    north: '#ff8a1f',
    south: '#e0368c',
  },
] as const;
type Look = (typeof looks)[number]['value'];

export function MagnetFieldDemo() {
  const [name, setName] = useState<Look>('classic');
  const [gap, setGap] = useState(26);
  const [speed, setSpeed] = useState(1);
  const look = looks.find(({ value }) => value === name) ?? looks[0];
  return (
    <DemoStage
      fill
      name={magnetFieldMeta.name}
      settings={
        <>
          <ChoiceSetting label="Color" options={looks} value={name} onChange={setName} />
          <RangeSetting
            label="Gap"
            min={18}
            max={48}
            step={2}
            unit=" px"
            value={gap}
            onChange={setGap}
          />
          <RangeSetting
            label="Speed"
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
      <MagnetField
        north={look.north}
        south={look.south}
        gap={gap}
        speed={speed}
        className="size-full"
      >
        <BackdropWords title="Pulled together" text="Click to turn the poles, or hold" />
      </MagnetField>
    </DemoStage>
  );
}
