import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting, SelectSetting } from '@/registry/demo-kit';
import { ShapeSwarm } from './shape-swarm.component';
import { shapeSwarmMeta } from './shape-swarm.meta';

const shapes = [
  { value: 'planet', label: 'Planet' },
  { value: 'heart', label: 'Heart' },
  { value: 'helix', label: 'Helix' },
  { value: 'knot', label: 'Knot' },
  { value: 'wave', label: 'Wave' },
  { value: 'star', label: 'Star' },
] as const;
type Shape = (typeof shapes)[number]['value'];
const looks = [
  { value: 'dusk', label: 'Dusk' },
  { value: 'reef', label: 'Reef' },
  { value: 'candy', label: 'Candy' },
] as const;
type Look = (typeof looks)[number]['value'];
const palettes = {
  dusk: ['#1f6bff', '#e8437f', '#ffae34'],
  reef: ['#0a4fe0', '#00b3b3', '#7bd934'],
  candy: ['#8b3dff', '#ff4fa3', '#ff8a5c'],
} as const;

export function ShapeSwarmDemo() {
  const [shape, setShape] = useState<Shape>('planet');
  const [look, setLook] = useState<Look>('dusk');
  const [grain, setGrain] = useState(1);
  return (
    <DemoStage
      name={shapeSwarmMeta.name}
      settings={
        <>
          <SelectSetting label="Shape" options={shapes} value={shape} onChange={setShape} />
          <ChoiceSetting label="Colors" options={looks} value={look} onChange={setLook} />
          <RangeSetting
            label="Grains"
            min={0.5}
            max={2}
            step={0.1}
            unit="×"
            value={grain}
            onChange={setGrain}
          />
        </>
      }
    >
      <ShapeSwarm
        shape={shape}
        label={`A ${shape} of glowing grains`}
        colors={palettes[look]}
        grain={grain}
        className="size-full min-h-60 cursor-grab active:cursor-grabbing"
      />
    </DemoStage>
  );
}
