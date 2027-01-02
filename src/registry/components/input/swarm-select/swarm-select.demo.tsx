import { useMemo, useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { SwarmSelect } from './swarm-select.component';
import { swarmSelectMeta } from './swarm-select.meta';

const moods = [
  { value: 'tide', label: 'Low tide', hint: 'Calm', color: '#2f8fff' },
  { value: 'ember', label: 'Ember', hint: 'Warm', color: '#ff6a2b' },
  { value: 'moss', label: 'Wet moss', hint: 'Soft', color: '#25b365' },
  { value: 'plum', label: 'Plum jam', hint: 'Rich', color: '#a347e0' },
  { value: 'sun', label: 'Noon sun', hint: 'Loud', color: '#ffb400' },
  { value: 'rose', label: 'Rose hip', hint: 'Sweet', color: '#f2407e' },
];

export function SwarmSelectDemo() {
  const [count, setCount] = useState(5);
  const options = useMemo(() => moods.slice(0, count), [count]);
  return (
    <DemoStage
      opensOver
      enlarge="top"
      name={swarmSelectMeta.name}
      settings={
        <RangeSetting label="Options" min={3} max={6} step={1} value={count} onChange={setCount} />
      }
    >
      <SwarmSelect label="Mood" options={options} defaultValue="tide" />
    </DemoStage>
  );
}
