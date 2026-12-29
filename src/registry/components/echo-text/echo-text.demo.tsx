import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { EchoText } from './echo-text.component';
import { echoTextMeta } from './echo-text.meta';

const palettes = [
  {
    value: 'rainbow',
    label: 'Rainbow',
    color: 'linear-gradient(90deg,#ffb800,#ff3d6e,#5b5bff)',
    colors: ['#ffb800', '#ff7a1a', '#ff3d6e', '#c13bff', '#5b5bff', '#1fa2ff'],
  },
  {
    value: 'lagoon',
    label: 'Lagoon',
    color: 'linear-gradient(90deg,#a7f3d0,#22d3ee,#1d4ed8)',
    colors: ['#a7f3d0', '#5eead4', '#22d3ee', '#0ea5e9', '#2563eb', '#1d4ed8'],
  },
  {
    value: 'rose',
    label: 'Rose',
    color: 'linear-gradient(90deg,#ffd6e4,#ff5c93,#b80f4c)',
    colors: ['#ffd6e4', '#ffa3c2', '#ff7aa8', '#ff5c93', '#e62e6e', '#b80f4c'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];
const idles = [
  { value: 'circle', label: 'Slow circle' },
  { value: 'rest', label: 'Rest' },
] as const;

export function EchoTextDemo() {
  const [palette, setPalette] = useState<Palette>('rainbow');
  const [depth, setDepth] = useState(0.34);
  const [idle, setIdle] = useState<(typeof idles)[number]['value']>('circle');
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      name={echoTextMeta.name}
      settings={
        <>
          <ChoiceSetting label="Color" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Depth"
            min={0.05}
            max={0.8}
            step={0.01}
            unit=""
            value={depth}
            onChange={setDepth}
          />
          <ChoiceSetting label="Pointer away" options={idles} value={idle} onChange={setIdle} />
        </>
      }
    >
      <p className="text-7xl leading-none font-bold tracking-[-0.05em] @2xl:text-[11rem]">
        <EchoText text="Echo" colors={look.colors} depth={depth} idle={idle === 'circle'} />
      </p>
    </DemoStage>
  );
}
