import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { DominoRing } from './domino-ring.component';
import { dominoRingMeta } from './domino-ring.meta';

const palettes = [
  {
    value: 'prism',
    label: 'Prism',
    color: 'linear-gradient(135deg,#5b7cff,#a463ff,#ff6aa8)',
    colors: ['#5b7cff', '#a463ff', '#ff6aa8', '#ffb04a', '#3ecf9b'],
  },
  {
    value: 'ocean',
    label: 'Ocean',
    color: 'linear-gradient(135deg,#0f6fff,#16b4d8,#7de3c3)',
    colors: ['#0f6fff', '#16b4d8', '#7de3c3'],
  },
  {
    value: 'peach',
    label: 'Peach',
    color: 'linear-gradient(135deg,#ff7a59,#ffb26b,#ff5f8f)',
    colors: ['#ff7a59', '#ffb26b', '#ff5f8f'],
  },
  {
    value: 'stone',
    label: 'Stone',
    color: 'linear-gradient(135deg,#8c93a3,#c3c8d2,#6a7080)',
    colors: ['#8c93a3', '#c3c8d2', '#6a7080'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function DominoRingDemo() {
  const [palette, setPalette] = useState<Palette>(palettes[0].value);
  const [count, setCount] = useState(96);
  const [waves, setWaves] = useState(5);
  const [speed, setSpeed] = useState(1);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={dominoRingMeta.name}
      tryOut="press"
      settings={
        <>
          <ChoiceSetting label="Color" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Dominoes"
            min={30}
            max={140}
            step={2}
            unit=""
            value={count}
            onChange={setCount}
          />
          <RangeSetting
            label="Waves"
            min={0}
            max={8}
            step={1}
            unit=""
            value={waves}
            onChange={setWaves}
          />
          <RangeSetting
            label="Speed"
            min={0.4}
            max={2.5}
            step={0.1}
            unit="×"
            value={speed}
            onChange={setSpeed}
          />
        </>
      }
    >
      <DominoRing
        colors={look.colors}
        count={count}
        waves={waves}
        speed={speed}
        className="size-full"
      >
        <BackdropWords title="Just one push" text="Click a domino to tip it" />
      </DominoRing>
    </DemoStage>
  );
}
