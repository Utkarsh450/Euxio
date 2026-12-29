import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { Fireworks } from './fireworks.component';
import { fireworksMeta } from './fireworks.meta';

const palettes = [
  {
    value: 'festival',
    label: 'Festival',
    color: 'linear-gradient(135deg,#ff4d6d,#ffb020,#2fd6a3,#3d9bff)',
    colors: ['#ff4d6d', '#ffb020', '#2fd6a3', '#3d9bff', '#b76bff', '#ff7a2f'],
  },
  {
    value: 'gold',
    label: 'Gold',
    color: 'linear-gradient(135deg,#ffcf5c,#ff9d2e)',
    colors: ['#ffc247', '#ff9d2e', '#ffd98a'],
  },
  {
    value: 'aqua',
    label: 'Aqua',
    color: 'linear-gradient(135deg,#22d3ee,#6366f1)',
    colors: ['#22c7ee', '#6366f1', '#34d8b0'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function FireworksDemo() {
  const [palette, setPalette] = useState<Palette>('festival');
  const [every, setEvery] = useState(1);
  const [size, setSize] = useState(1);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={fireworksMeta.name}
      tryOut="press"
      settings={
        <>
          <ChoiceSetting label="Color" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Pause"
            min={0}
            max={5}
            step={0.2}
            unit=" s"
            value={every}
            onChange={setEvery}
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
        </>
      }
    >
      <Fireworks colors={look.colors} every={every} size={size} className="size-full">
        <BackdropWords title="We did it" text="Click anywhere, or hold for a larger one" />
      </Fireworks>
    </DemoStage>
  );
}
