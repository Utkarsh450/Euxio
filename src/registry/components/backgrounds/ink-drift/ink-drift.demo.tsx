import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { InkDrift } from './ink-drift.component';
import { inkDriftMeta } from './ink-drift.meta';

const palettes = [
  {
    value: 'sunset',
    label: 'Sunset',
    color: 'linear-gradient(135deg,#ff5a36,#7a3cff,#1fa2ff)',
    colors: ['#ff5a36', '#7a3cff', '#1fa2ff'],
  },
  {
    value: 'garden',
    label: 'Garden',
    color: 'linear-gradient(135deg,#ffb800,#12b76a,#0ea5b7)',
    colors: ['#ffb800', '#12b76a', '#0ea5b7'],
  },
  {
    value: 'candy',
    label: 'Candy',
    color: 'linear-gradient(135deg,#ff4f9a,#ff9f43,#8b5cf6)',
    colors: ['#ff4f9a', '#ff9f43', '#8b5cf6'],
  },
  {
    value: 'ink',
    label: 'Ink',
    color: 'linear-gradient(135deg,#5b6472,#8d99ae,#3d4757)',
    colors: ['#5b6472', '#8d99ae', '#3d4757'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function InkDriftDemo() {
  const [palette, setPalette] = useState<Palette>('sunset');
  const [speed, setSpeed] = useState(1);
  const [scale, setScale] = useState(1.6);
  const [strength, setStrength] = useState(0.9);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={inkDriftMeta.name}
      settings={
        <>
          <ChoiceSetting label="Color" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Speed"
            min={0}
            max={3}
            step={0.1}
            unit="×"
            value={speed}
            onChange={setSpeed}
          />
          <RangeSetting
            label="Detail"
            min={0.8}
            max={4}
            step={0.1}
            unit=""
            value={scale}
            onChange={setScale}
          />
          <RangeSetting
            label="Strength"
            min={0.2}
            max={1}
            step={0.05}
            unit=""
            value={strength}
            onChange={setStrength}
          />
        </>
      }
    >
      <InkDrift
        colors={look.colors}
        speed={speed}
        scale={scale}
        strength={strength}
        className="size-full"
      >
        <BackdropWords title="Say it in color" text="Stir it, click to drop ink, or hold" />
      </InkDrift>
    </DemoStage>
  );
}
