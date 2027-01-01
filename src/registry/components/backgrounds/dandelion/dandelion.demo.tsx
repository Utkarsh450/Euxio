import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { Dandelion } from './dandelion.component';
import { dandelionMeta } from './dandelion.meta';

const seeds = [
  { value: 'hazel', label: 'Hazel', color: '#b3743a' },
  { value: 'berry', label: 'Berry', color: '#e0487f' },
  { value: 'sky', label: 'Sky', color: '#3d8bff' },
] as const;
type Seeds = (typeof seeds)[number]['value'];

export function DandelionDemo() {
  const [seed, setSeed] = useState<Seeds>('hazel');
  const [flowers, setFlowers] = useState(4);
  const [size, setSize] = useState(1);
  const [wind, setWind] = useState(1);
  const look = seeds.find(({ value }) => value === seed) ?? seeds[0];
  return (
    <DemoStage
      fill
      name={dandelionMeta.name}
      settings={
        <>
          <ChoiceSetting label="Seeds" options={seeds} value={seed} onChange={setSeed} />
          <RangeSetting
            label="Flowers"
            min={1}
            max={7}
            step={1}
            unit=""
            value={flowers}
            onChange={setFlowers}
          />
          <RangeSetting
            label="Size"
            min={0.6}
            max={1.6}
            step={0.1}
            unit="×"
            value={size}
            onChange={setSize}
          />
          <RangeSetting
            label="Wind"
            min={0}
            max={3}
            step={0.1}
            unit="×"
            value={wind}
            onChange={setWind}
          />
        </>
      }
    >
      <Dandelion color={look.color} flowers={flowers} size={size} wind={wind} className="size-full">
        <BackdropWords title="Make a wish" text="Click a flower to blow, or sweep past it" />
      </Dandelion>
    </DemoStage>
  );
}
