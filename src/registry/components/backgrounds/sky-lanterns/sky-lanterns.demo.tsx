import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { SkyLanterns } from './sky-lanterns.component';
import { skyLanternsMeta } from './sky-lanterns.meta';

const palettes = [
  {
    value: 'amber',
    label: 'Amber',
    color: 'linear-gradient(135deg,#ff9a3c,#ff7a45,#ffb84d)',
    colors: ['#ff9a3c', '#ff7a45', '#ffb84d', '#f8685a'],
  },
  {
    value: 'candy',
    label: 'Candy',
    color: 'linear-gradient(135deg,#ff6fa5,#b07cff,#ff9a6c)',
    colors: ['#ff6fa5', '#b07cff', '#ff9a6c', '#6fb1ff'],
  },
  {
    value: 'jade',
    label: 'Jade',
    color: 'linear-gradient(135deg,#34c79a,#8ad85c,#2fb5c7)',
    colors: ['#34c79a', '#8ad85c', '#2fb5c7'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function SkyLanternsDemo() {
  const [palette, setPalette] = useState<Palette>(palettes[0].value);
  const [count, setCount] = useState(16);
  const [size, setSize] = useState(1);
  const [speed, setSpeed] = useState(1);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={skyLanternsMeta.name}
      settings={
        <>
          <ChoiceSetting label="Paper" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Lanterns"
            min={0}
            max={40}
            step={1}
            unit=""
            value={count}
            onChange={setCount}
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
      <SkyLanterns
        colors={look.colors}
        count={count}
        size={size}
        speed={speed}
        className="size-full"
      >
        <BackdropWords title="Let it go" text="Click the sky to light a lantern" />
      </SkyLanterns>
    </DemoStage>
  );
}
