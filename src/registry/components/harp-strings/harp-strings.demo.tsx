import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { HarpStrings } from './harp-strings.component';
import { harpStringsMeta } from './harp-strings.meta';

const palettes = [
  {
    value: 'sunset',
    label: 'Sunset',
    color: 'linear-gradient(90deg,#ff5a36,#ff3d9a,#7a5cff,#1fa2ff)',
    colors: ['#ff5a36', '#ff3d9a', '#7a5cff', '#1fa2ff'],
  },
  {
    value: 'meadow',
    label: 'Meadow',
    color: 'linear-gradient(90deg,#c0d62f,#22c07a,#0ea5b7)',
    colors: ['#c0d62f', '#22c07a', '#0ea5b7'],
  },
  {
    value: 'brass',
    label: 'Brass',
    color: 'linear-gradient(90deg,#ffb020,#e8792b)',
    colors: ['#ffb020', '#e8792b'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];
const idles = [
  { value: 'breeze', label: 'Breeze' },
  { value: 'rest', label: 'Rest' },
] as const;

export function HarpStringsDemo() {
  const [palette, setPalette] = useState<Palette>('sunset');
  const [strings, setStrings] = useState(32);
  const [pull, setPull] = useState(34);
  const [idle, setIdle] = useState<(typeof idles)[number]['value']>('breeze');
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={harpStringsMeta.name}
      tryOut="sweep"
      settings={
        <>
          <ChoiceSetting label="Color" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Strings"
            min={8}
            max={60}
            step={1}
            unit=""
            value={strings}
            onChange={setStrings}
          />
          <RangeSetting
            label="Pull"
            min={10}
            max={80}
            step={2}
            unit=" px"
            value={pull}
            onChange={setPull}
          />
          <ChoiceSetting label="Pointer away" options={idles} value={idle} onChange={setIdle} />
        </>
      }
    >
      <HarpStrings
        colors={look.colors}
        strings={strings}
        pull={pull}
        idle={idle === 'breeze'}
        className="size-full"
      >
        <BackdropWords title="Play it" text="Sweep over the strings, or click to strum" />
      </HarpStrings>
    </DemoStage>
  );
}
