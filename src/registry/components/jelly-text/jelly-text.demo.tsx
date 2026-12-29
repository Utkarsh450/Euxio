import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { JellyText } from './jelly-text.component';
import { jellyTextMeta } from './jelly-text.meta';

const palettes = [
  {
    value: 'candy',
    label: 'Candy',
    color: 'linear-gradient(90deg,#ff4f8b,#ff9a2e,#22c58b,#3d8bff)',
    colors: ['#ff4f8b', '#ff9a2e', '#22c58b', '#3d8bff', '#a566ff'],
  },
  { value: 'lime', label: 'Lime', color: '#4cbf3a', colors: ['#4cbf3a'] },
  { value: 'berry', label: 'Berry', color: '#e0356f', colors: ['#e0356f', '#b12fd0'] },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function JellyTextDemo() {
  const [palette, setPalette] = useState<Palette>('candy');
  const [softness, setSoftness] = useState(1);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      name={jellyTextMeta.name}
      tryOut="sweep"
      settings={
        <>
          <ChoiceSetting label="Color" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Softness"
            min={0.4}
            max={3}
            step={0.1}
            unit="×"
            value={softness}
            onChange={setSoftness}
          />
        </>
      }
    >
      <p className="text-7xl leading-none font-extrabold tracking-[-0.03em] @2xl:text-[10rem]">
        <JellyText text="Jelly" colors={look.colors} softness={softness} />
      </p>
    </DemoStage>
  );
}
