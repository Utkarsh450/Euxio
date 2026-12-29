import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { SilkRibbons } from './silk-ribbons.component';
import { silkRibbonsMeta } from './silk-ribbons.meta';

const palettes = [
  {
    value: 'gala',
    label: 'Gala',
    color: 'linear-gradient(90deg,#ff4f7b,#ff9a3d,#7c5cff,#22b8e6)',
    colors: ['#ff4f7b', '#ff9a3d', '#7c5cff', '#22b8e6'],
  },
  {
    value: 'ruby',
    label: 'Ruby',
    color: 'linear-gradient(90deg,#e11d48,#ff6f91,#b0124a)',
    colors: ['#e11d48', '#ff6f91', '#c21550'],
  },
  {
    value: 'ocean',
    label: 'Ocean',
    color: 'linear-gradient(90deg,#0ea5e9,#14b8a6,#4f6bff)',
    colors: ['#0ea5e9', '#14b8a6', '#4f6bff'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function SilkRibbonsDemo() {
  const [palette, setPalette] = useState<Palette>('gala');
  const [thickness, setThickness] = useState(46);
  const [length, setLength] = useState(1);
  const [speed, setSpeed] = useState(1);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={silkRibbonsMeta.name}
      settings={
        <>
          <ChoiceSetting label="Color" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Thickness"
            min={10}
            max={90}
            step={2}
            unit=" px"
            value={thickness}
            onChange={setThickness}
          />
          <RangeSetting
            label="Length"
            min={0.4}
            max={2}
            step={0.1}
            unit="×"
            value={length}
            onChange={setLength}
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
      <SilkRibbons
        colors={look.colors}
        thickness={thickness}
        length={length}
        speed={speed}
        className="size-full"
      >
        <BackdropWords title="Follow me" text="Move, click to throw them, or hold for a whirl" />
      </SilkRibbons>
    </DemoStage>
  );
}
