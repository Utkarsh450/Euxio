import { useState } from 'react';
import { BackdropWords, ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { KoiPond } from './koi-pond.component';
import { koiPondMeta } from './koi-pond.meta';

const waters = [
  { value: 'lagoon', label: 'Lagoon', color: '#5cc3c4' },
  { value: 'lake', label: 'Lake', color: '#5b9df0' },
  { value: 'moss', label: 'Moss', color: '#7dbb7a' },
] as const;
type Water = (typeof waters)[number]['value'];

export function KoiPondDemo() {
  const [water, setWater] = useState<Water>('lagoon');
  const [fish, setFish] = useState(9);
  const [size, setSize] = useState(1);
  const [speed, setSpeed] = useState(1);
  const look = waters.find(({ value }) => value === water) ?? waters[0];
  return (
    <DemoStage
      fill
      name={koiPondMeta.name}
      settings={
        <>
          <ChoiceSetting label="Water" options={waters} value={water} onChange={setWater} />
          <RangeSetting
            label="Fish"
            min={1}
            max={20}
            step={1}
            unit=""
            value={fish}
            onChange={setFish}
          />
          <RangeSetting
            label="Size"
            min={0.6}
            max={1.8}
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
      <KoiPond water={look.color} fish={fish} size={size} speed={speed} className="size-full">
        <BackdropWords title="Slow down" text="Click the water to feed them" />
      </KoiPond>
    </DemoStage>
  );
}
