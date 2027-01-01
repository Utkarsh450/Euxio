import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { Jellyfish } from './jellyfish.component';
import { jellyfishMeta } from './jellyfish.meta';

const palettes = [
  {
    value: 'reef',
    label: 'Reef',
    color: 'linear-gradient(135deg,#7c6bff,#ff6fb1,#38bdf8)',
    colors: ['#7c6bff', '#ff6fb1', '#38bdf8'],
  },
  {
    value: 'ember',
    label: 'Ember',
    color: 'linear-gradient(135deg,#ff8a4c,#ff5470,#ffc14d)',
    colors: ['#ff8a4c', '#ff5470', '#ffc14d'],
  },
  {
    value: 'abyss',
    label: 'Abyss',
    color: 'linear-gradient(135deg,#22d3a6,#3b9dff,#8b7bff)',
    colors: ['#22d3a6', '#3b9dff', '#8b7bff'],
  },
  {
    value: 'moon',
    label: 'Moon',
    color: 'linear-gradient(135deg,#9fb4d8,#c4b8e8,#8fd0dc)',
    colors: ['#9fb4d8', '#c4b8e8', '#8fd0dc'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function JellyfishDemo() {
  const [palette, setPalette] = useState<Palette>(palettes[0].value);
  const [count, setCount] = useState(9);
  const [size, setSize] = useState(1);
  const [speed, setSpeed] = useState(1);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={jellyfishMeta.name}
      settings={
        <>
          <ChoiceSetting label="Glow" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Jellyfish"
            min={1}
            max={20}
            step={1}
            unit=""
            value={count}
            onChange={setCount}
          />
          <RangeSetting
            label="Size"
            min={0.5}
            max={2}
            step={0.1}
            unit="×"
            value={size}
            onChange={setSize}
          />
          <RangeSetting
            label="Speed"
            min={0}
            max={3}
            step={0.1}
            unit="×"
            value={speed}
            onChange={setSpeed}
          />
        </>
      }
    >
      <Jellyfish colors={look.colors} count={count} size={size} speed={speed} className="size-full">
        <BackdropWords title="Go deeper" text="Hold still and they come to you" />
      </Jellyfish>
    </DemoStage>
  );
}
