import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { LightCurtain } from './light-curtain.component';
import { lightCurtainMeta } from './light-curtain.meta';

const palettes = [
  {
    value: 'north',
    label: 'North',
    color: 'linear-gradient(135deg,#2ee6a6,#4d7cdc,#a855f7)',
    colors: ['#2ee6a6', '#4d7cdc', '#a855f7'],
  },
  {
    value: 'dawn',
    label: 'Dawn',
    color: 'linear-gradient(135deg,#ffb347,#ff5f6d,#a855f7)',
    colors: ['#ffb347', '#ff5f6d', '#a855f7'],
  },
  {
    value: 'ice',
    label: 'Ice',
    color: 'linear-gradient(135deg,#7dd3fc,#38bdf8,#818cf8)',
    colors: ['#7dd3fc', '#38bdf8', '#818cf8'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function LightCurtainDemo() {
  const [palette, setPalette] = useState<Palette>('north');
  const [speed, setSpeed] = useState(1);
  const [height, setHeight] = useState(1);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={lightCurtainMeta.name}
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
            label="Height"
            min={0.4}
            max={2}
            step={0.1}
            unit="×"
            value={height}
            onChange={setHeight}
          />
        </>
      }
    >
      <LightCurtain colors={look.colors} speed={speed} height={height} className="size-full">
        <BackdropWords title="Good evening" text="Part it, click for a gust, or hold" />
      </LightCurtain>
    </DemoStage>
  );
}
