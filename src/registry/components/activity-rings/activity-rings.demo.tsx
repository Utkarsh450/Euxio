import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { ActivityRings } from './activity-rings.component';
import { activityRingsMeta } from './activity-rings.meta';

const days = [
  ['Monday', 410, 24, 9],
  ['Tuesday', 655, 41, 12],
  ['Wednesday', 290, 12, 7],
  ['Thursday', 720, 52, 11],
  ['Friday', 505, 30, 10],
  ['Saturday', 880, 74, 13],
  ['Sunday', 468, 38, 8],
] as const;

export function ActivityRingsDemo() {
  const [move, setMove] = useState(600);
  return (
    <DemoStage
      name={activityRingsMeta.name}
      settings={
        <RangeSetting
          label="Move goal"
          min={300}
          max={900}
          step={50}
          value={move}
          onChange={setMove}
        />
      }
    >
      <ActivityRings
        label="Your week"
        goals={[
          { id: 'move', label: 'Move', unit: 'kcal', goal: move, color: '#FF3D71' },
          { id: 'train', label: 'Exercise', unit: 'min', goal: 40, color: '#5BD216' },
          { id: 'stand', label: 'Stand', unit: 'h', goal: 12, color: '#16BFE8' },
        ]}
        days={days.map(([name, calories, train, stand]) => ({
          id: name,
          name,
          values: { move: calories, train, stand },
        }))}
        defaultDayId="Saturday"
      />
    </DemoStage>
  );
}
