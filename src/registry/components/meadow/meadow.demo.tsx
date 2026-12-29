import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { Meadow } from './meadow.component';
import { meadowMeta } from './meadow.meta';

const palettes = [
  {
    value: 'summer',
    label: 'Summer',
    color: 'linear-gradient(135deg,#b9d88a,#3f8f4b,#f0443a)',
    colors: ['#b9d88a', '#3f8f4b', '#f0443a'],
  },
  {
    value: 'lavender',
    label: 'Lavender',
    color: 'linear-gradient(135deg,#c9d6a8,#5f8a5a,#8b5cf6)',
    colors: ['#c9d6a8', '#5f8a5a', '#8b5cf6'],
  },
  {
    value: 'autumn',
    label: 'Autumn',
    color: 'linear-gradient(135deg,#f0d08a,#b9772f,#fff1d6)',
    colors: ['#f0d08a', '#b9772f', '#fff1d6'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function MeadowDemo() {
  const [palette, setPalette] = useState<Palette>(palettes[0].value);
  const [height, setHeight] = useState(0.42);
  const [wind, setWind] = useState(1);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={meadowMeta.name}
      settings={
        <>
          <ChoiceSetting label="Season" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Height"
            min={0.2}
            max={0.8}
            step={0.02}
            unit=""
            value={height}
            onChange={setHeight}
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
      <Meadow colors={look.colors} height={height} wind={wind} className="size-full">
        <BackdropWords
          title="Go outside"
          text="Run your hand through the grass, or click for a gust"
        />
      </Meadow>
    </DemoStage>
  );
}
