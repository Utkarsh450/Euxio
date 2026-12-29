import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { Quicksilver } from './quicksilver.component';
import { quicksilverMeta } from './quicksilver.meta';

const palettes = [
  {
    value: 'pearl',
    label: 'Pearl',
    color: 'linear-gradient(135deg,#ff7ac6,#7aa8ff,#ffd48a)',
    colors: ['#ff7ac6', '#7aa8ff', '#ffd48a'],
  },
  {
    value: 'gold',
    label: 'Gold',
    color: 'linear-gradient(135deg,#ff9f1c,#ffc94d,#ffefb0)',
    colors: ['#ff9f1c', '#ffc94d', '#ffefb0'],
  },
  {
    value: 'petrol',
    label: 'Petrol',
    color: 'linear-gradient(135deg,#8b5cf6,#06b6d4,#a3e635)',
    colors: ['#8b5cf6', '#06b6d4', '#a3e635'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function QuicksilverDemo() {
  const [palette, setPalette] = useState<Palette>('pearl');
  const [tint, setTint] = useState(0.45);
  const [size, setSize] = useState(1);
  const [speed, setSpeed] = useState(1);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={quicksilverMeta.name}
      settings={
        <>
          <ChoiceSetting label="Color" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Tint"
            min={0}
            max={1}
            step={0.05}
            unit=""
            value={tint}
            onChange={setTint}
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
      <Quicksilver colors={look.colors} tint={tint} size={size} speed={speed} className="size-full">
        <BackdropWords title="Melt together" text="Click to add a drop, or hold to gather it" />
      </Quicksilver>
    </DemoStage>
  );
}
