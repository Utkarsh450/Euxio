import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { SequinWall } from './sequin-wall.component';
import { sequinWallMeta } from './sequin-wall.meta';

const looks = [
  {
    value: 'candy',
    label: 'Candy',
    color: 'linear-gradient(135deg,#ff4f8b 50%,#ffd25e 50%)',
    front: '#ff4f8b',
    back: '#ffd25e',
  },
  {
    value: 'mermaid',
    label: 'Mermaid',
    color: 'linear-gradient(135deg,#17b3a6 50%,#b18cff 50%)',
    front: '#17b3a6',
    back: '#c9adff',
  },
  {
    value: 'night',
    label: 'Night',
    color: 'linear-gradient(135deg,#33406b 50%,#d5dbe8 50%)',
    front: '#33406b',
    back: '#d5dbe8',
  },
] as const;
type Look = (typeof looks)[number]['value'];
const shimmers = [
  { value: 'on', label: 'On' },
  { value: 'off', label: 'Off' },
] as const;

export function SequinWallDemo() {
  const [name, setName] = useState<Look>('candy');
  const [size, setSize] = useState(18);
  const [shimmer, setShimmer] = useState<(typeof shimmers)[number]['value']>('on');
  const look = looks.find(({ value }) => value === name) ?? looks[0];
  return (
    <DemoStage
      fill
      name={sequinWallMeta.name}
      settings={
        <>
          <ChoiceSetting label="Color" options={looks} value={name} onChange={setName} />
          <RangeSetting
            label="Size"
            min={12}
            max={36}
            step={2}
            unit=" px"
            value={size}
            onChange={setSize}
          />
          <ChoiceSetting label="Shimmer" options={shimmers} value={shimmer} onChange={setShimmer} />
        </>
      }
    >
      <SequinWall
        text="Hello"
        front={look.front}
        back={look.back}
        size={size}
        shimmer={shimmer === 'on'}
        className="size-full"
      />
    </DemoStage>
  );
}
