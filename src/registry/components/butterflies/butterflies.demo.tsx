import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { Butterflies } from './butterflies.component';
import { butterfliesMeta } from './butterflies.meta';

const palettes = [
  {
    value: 'garden',
    label: 'Garden',
    color: 'linear-gradient(135deg,#ff8a1f,#2f8bff,#ffd02e)',
    colors: ['#ff8a1f', '#2f8bff', '#ffd02e', '#e8468f', '#28b88a'],
  },
  {
    value: 'morpho',
    label: 'Morpho',
    color: 'linear-gradient(135deg,#1f7bff,#12b5e5,#5a5bf0)',
    colors: ['#1f7bff', '#12b5e5', '#5a5bf0'],
  },
  {
    value: 'monarch',
    label: 'Monarch',
    color: 'linear-gradient(135deg,#ff7a1a,#ffa928,#f2542d)',
    colors: ['#ff7a1a', '#ffa928', '#f2542d'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function ButterfliesDemo() {
  const [palette, setPalette] = useState<Palette>(palettes[0].value);
  const [count, setCount] = useState(12);
  const [size, setSize] = useState(1);
  const [calm, setCalm] = useState(1);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={butterfliesMeta.name}
      settings={
        <>
          <ChoiceSetting label="Wings" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Butterflies"
            min={1}
            max={30}
            step={1}
            unit=""
            value={count}
            onChange={setCount}
          />
          <RangeSetting
            label="Size"
            min={0.6}
            max={2}
            step={0.1}
            unit="×"
            value={size}
            onChange={setSize}
          />
          <RangeSetting
            label="Calm"
            min={0.2}
            max={3}
            step={0.1}
            unit="×"
            value={calm}
            onChange={setCalm}
          />
        </>
      }
    >
      <Butterflies colors={look.colors} count={count} size={size} calm={calm} className="size-full">
        <BackdropWords title="Hold still" text="They come to a quiet hand, and flee from a click" />
      </Butterflies>
    </DemoStage>
  );
}
