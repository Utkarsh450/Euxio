import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { ContourMap } from './contour-map.component';
import { contourMapMeta } from './contour-map.meta';

const palettes = [
  { value: 'orange', label: 'Orange', color: '#ff6a1f' },
  { value: 'blue', label: 'Blue', color: '#0a84ff' },
  { value: 'green', label: 'Green', color: '#1fb454' },
  { value: 'pink', label: 'Pink', color: '#ff3d81' },
] as const;
type Palette = (typeof palettes)[number]['value'];

export function ContourMapDemo() {
  const [palette, setPalette] = useState<Palette>('orange');
  const [speed, setSpeed] = useState(1);
  const [lines, setLines] = useState(22);
  const [scale, setScale] = useState(1.7);
  const look = palettes.find(({ value }) => value === palette) ?? palettes[0];
  return (
    <DemoStage
      fill
      name={contourMapMeta.name}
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
            label="Lines"
            min={8}
            max={40}
            step={1}
            unit=""
            value={lines}
            onChange={setLines}
          />
          <RangeSetting
            label="Hills"
            min={0.8}
            max={4}
            step={0.1}
            unit=""
            value={scale}
            onChange={setScale}
          />
        </>
      }
    >
      <ContourMap
        accent={look.color}
        speed={speed}
        lines={lines}
        scale={scale}
        className="size-full"
      >
        <BackdropWords title="Find your way" text="Raise a hill, click to shake it, or hold" />
      </ContourMap>
    </DemoStage>
  );
}
