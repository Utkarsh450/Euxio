import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { DotSea } from './dot-sea.component';
import { dotSeaMeta } from './dot-sea.meta';

const palettes = [
  { value: 'orange', label: 'Orange', color: '#ff6a1f' },
  { value: 'blue', label: 'Blue', color: '#0a84ff' },
  { value: 'green', label: 'Green', color: '#1fb454' },
  { value: 'pink', label: 'Pink', color: '#ff3d81' },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function DotSeaDemo() {
  const [palette, setPalette] = useState<Palette>('blue');
  const [speed, setSpeed] = useState(1);
  const [gap, setGap] = useState(14);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={dotSeaMeta.name}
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
            label="Spacing"
            min={8}
            max={28}
            step={1}
            unit=" px"
            value={gap}
            onChange={setGap}
          />
        </>
      }
    >
      <DotSea accent={look.color} speed={speed} gap={gap} className="size-full">
        <BackdropWords title="Make waves" text="Click to drop a stone, or hold" />
      </DotSea>
    </DemoStage>
  );
}
