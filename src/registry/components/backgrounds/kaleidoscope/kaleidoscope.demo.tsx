import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { Kaleidoscope } from './kaleidoscope.component';
import { kaleidoscopeMeta } from './kaleidoscope.meta';

const palettes = [
  {
    value: 'carnival',
    label: 'Carnival',
    color: 'linear-gradient(135deg,#ff3d81,#4d7cdc,#ffb52e)',
    colors: ['#ff3d81', '#4d7cdc', '#ffb52e'],
  },
  {
    value: 'reef',
    label: 'Reef',
    color: 'linear-gradient(135deg,#00b8a9,#ff7a59,#1f6feb)',
    colors: ['#00b8a9', '#ff7a59', '#1f6feb'],
  },
  {
    value: 'dusk',
    label: 'Dusk',
    color: 'linear-gradient(135deg,#7c3aed,#f472b6,#38bdf8)',
    colors: ['#7c3aed', '#f472b6', '#38bdf8'],
  },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function KaleidoscopeDemo() {
  const [palette, setPalette] = useState<Palette>('carnival');
  const [mirrors, setMirrors] = useState(8);
  const [size, setSize] = useState(1);
  const [speed, setSpeed] = useState(1);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={kaleidoscopeMeta.name}
      settings={
        <>
          <ChoiceSetting label="Color" options={palettes} value={palette} onChange={setPalette} />
          <RangeSetting
            label="Mirrors"
            min={3}
            max={16}
            step={1}
            unit=""
            value={mirrors}
            onChange={setMirrors}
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
            max={4}
            step={0.1}
            unit="×"
            value={speed}
            onChange={setSpeed}
          />
        </>
      }
    >
      <Kaleidoscope
        colors={look.colors}
        mirrors={mirrors}
        size={size}
        speed={speed}
        className="size-full"
      />
    </DemoStage>
  );
}
