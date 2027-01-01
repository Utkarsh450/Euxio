import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { LivingGlobe } from './living-globe.component';
import { livingGlobeMeta } from './living-globe.meta';

const places = [
  { id: 'lagos', label: 'Lagos', note: '241', latitude: 6.5, longitude: 3.4 },
  { id: 'berlin', label: 'Berlin', note: '318', latitude: 52.5, longitude: 13.4 },
  { id: 'mumbai', label: 'Mumbai', note: '502', latitude: 19.1, longitude: 72.9 },
  { id: 'tokyo', label: 'Tokyo', note: '377', latitude: 35.7, longitude: 139.7 },
  { id: 'york', label: 'New York', note: '452', latitude: 40.7, longitude: -74 },
  { id: 'rio', label: 'Rio', note: '129', latitude: -22.9, longitude: -43.2 },
];
const lamps = [
  { value: '#ffb03a', label: 'Amber', color: '#ffb03a' },
  { value: '#2fc0ff', label: 'Ice', color: '#2fc0ff' },
  { value: '#ff5a7a', label: 'Rose', color: '#ff5a7a' },
] as const;
const noon = Date.UTC(2026, 5, 21);

export function LivingGlobeDemo() {
  const [hour, setHour] = useState(17);
  const [speed, setSpeed] = useState(0.6);
  const [lights, setLights] = useState<(typeof lamps)[number]['value']>(lamps[0].value);
  return (
    <DemoStage
      fill
      name={livingGlobeMeta.name}
      settings={
        <>
          <RangeSetting
            label="Time in London"
            min={0}
            max={23.5}
            step={0.5}
            unit=" h"
            value={hour}
            onChange={setHour}
          />
          <RangeSetting
            label="Speed"
            min={0}
            max={4}
            step={0.2}
            unit="×"
            value={speed}
            onChange={setSpeed}
          />
          <ChoiceSetting label="Lights" options={lamps} value={lights} onChange={setLights} />
        </>
      }
    >
      <div className="flex size-full items-center justify-center p-2">
        <LivingGlobe
          label="Orders in the last hour"
          places={places}
          time={noon + hour * 3_600_000}
          speed={speed}
          lights={lights}
          className="h-full w-auto max-w-full"
        />
      </div>
    </DemoStage>
  );
}
