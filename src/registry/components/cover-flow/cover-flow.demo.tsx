import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { CoverFlow } from './cover-flow.component';
import { coverFlowMeta } from './cover-flow.meta';

const covers = [
  { id: 'flower', label: 'Night Garden', detail: 'Violet Hours', glow: '#5b4bff' },
  { id: 'bloom', label: 'Soft Focus', detail: 'The Petals', glow: '#ff8a3d' },
  { id: 'peak', label: 'First Light', detail: 'Rosa Ridge', glow: '#ff5fa2' },
  { id: 'dunes', label: 'Slow Waves', detail: 'Coastline', glow: '#22b8f0' },
  { id: 'ink', label: 'One Line', detail: 'Studio Ink', glow: '#d8c7a3' },
].map((item) => ({
  ...item,
  cover: (
    <img loading="lazy" decoding="async" src={`/art/${item.id}.webp`} alt="" draggable={false} />
  ),
}));

export function CoverFlowDemo() {
  const [turn, setTurn] = useState(48);
  return (
    <DemoStage
      name={coverFlowMeta.name}
      settings={
        <RangeSetting
          label="Turn"
          min={0}
          max={75}
          step={5}
          unit="°"
          value={turn}
          onChange={setTurn}
        />
      }
    >
      <CoverFlow
        label="Albums"
        items={covers}
        defaultIndex={2}
        turn={turn}
        className="@2xl:[--cover:17rem]"
      />
    </DemoStage>
  );
}
