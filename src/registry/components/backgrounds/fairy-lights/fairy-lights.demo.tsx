import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { FairyLights } from './fairy-lights.component';
import { fairyLightsMeta } from './fairy-lights.meta';

const palettes = [
  {
    value: 'party',
    label: 'Party',
    color: 'linear-gradient(90deg,#ff4d4d,#ffb020,#2fd17a,#3d9bff)',
    colors: ['#ff4d4d', '#ffb020', '#2fd17a', '#3d9bff', '#d264ff'],
  },
  {
    value: 'warm',
    label: 'Warm',
    color: 'linear-gradient(90deg,#ffb84d,#ff9a3d)',
    colors: ['#ffb84d', '#ffa53d', '#ffc766'],
  },
  {
    value: 'candy',
    label: 'Candy',
    color: 'linear-gradient(90deg,#ff5fa2,#8f7bff,#38c6f4)',
    colors: ['#ff5fa2', '#8f7bff', '#38c6f4'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function FairyLightsDemo() {
  const [palette, setPalette] = useState<Palette>('party');
  const [strings, setStrings] = useState(2);
  const [gap, setGap] = useState(68);
  const [wind, setWind] = useState(0.35);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={fairyLightsMeta.name}
      settings={
        <>
          <ChoiceSetting label="Color" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Strings"
            min={1}
            max={4}
            step={1}
            unit=""
            value={strings}
            onChange={setStrings}
          />
          <RangeSetting
            label="Gap"
            min={44}
            max={120}
            step={4}
            unit=" px"
            value={gap}
            onChange={setGap}
          />
          <RangeSetting
            label="Wind"
            min={0}
            max={1}
            step={0.05}
            unit=""
            value={wind}
            onChange={setWind}
          />
        </>
      }
    >
      <FairyLights
        colors={look.colors}
        strings={strings}
        gap={gap}
        wind={wind}
        className="size-full"
      >
        <BackdropWords title="Light it up" text="Brush past the lights, or click a bulb" />
      </FairyLights>
    </DemoStage>
  );
}
