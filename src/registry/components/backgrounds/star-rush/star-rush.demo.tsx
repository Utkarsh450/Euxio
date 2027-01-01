import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { StarRush } from './star-rush.component';
import { starRushMeta } from './star-rush.meta';

const palettes = [
  {
    value: 'nebula',
    label: 'Nebula',
    color: 'linear-gradient(135deg,#5ea8ff,#ff8fd0,#ffb454)',
    colors: ['#5ea8ff', '#ff8fd0', '#ffb454'],
  },
  {
    value: 'ion',
    label: 'Ion',
    color: 'linear-gradient(135deg,#22d3ee,#4d7cdc,#8b5cf6)',
    colors: ['#22d3ee', '#4d7cdc', '#8b5cf6'],
  },
  {
    value: 'ember',
    label: 'Ember',
    color: 'linear-gradient(135deg,#ff4d2e,#ff8a1f,#ffc53d)',
    colors: ['#ff4d2e', '#ff8a1f', '#ffc53d'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function StarRushDemo() {
  const [palette, setPalette] = useState<Palette>('nebula');
  const [density, setDensity] = useState(0.55);
  const [speed, setSpeed] = useState(1);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={starRushMeta.name}
      settings={
        <>
          <ChoiceSetting label="Color" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Stars"
            min={0.1}
            max={1}
            step={0.05}
            unit=""
            value={density}
            onChange={setDensity}
          />
          <RangeSetting
            label="Speed"
            min={0}
            max={5}
            step={0.1}
            unit="×"
            value={speed}
            onChange={setSpeed}
          />
        </>
      }
    >
      <StarRush colors={look.colors} density={density} speed={speed} className="size-full">
        <BackdropWords title="Go further" text="Press and hold for light speed" />
      </StarRush>
    </DemoStage>
  );
}
