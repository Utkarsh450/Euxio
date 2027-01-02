import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { ParticleSphere } from './particle-sphere.component';
import { particleSphereMeta } from './particle-sphere.meta';

const looks = [
  { value: 'ink', label: 'Ink' },
  { value: 'dawn', label: 'Dawn', color: '#8f6bff' },
  { value: 'mint', label: 'Mint', color: '#17b890' },
  { value: 'ember', label: 'Ember', color: '#ff7a2f' },
] as const;
const colors = {
  dawn: ['#5b8cff', '#8f6bff', '#ff6d5a'],
  mint: ['#17b890', '#2a8cff', '#ffb300'],
  ember: ['#ffa62b', '#f0433a', '#4d7cff'],
} as const;

export function ParticleSphereDemo() {
  const [look, setLook] = useState<(typeof looks)[number]['value']>('ink');
  const [count, setCount] = useState(11);
  const [swell, setSwell] = useState(1);
  const [force, setForce] = useState(1);
  return (
    <DemoStage
      fill
      name={particleSphereMeta.name}
      settings={
        <>
          <ChoiceSetting label="Colors" options={looks} value={look} onChange={setLook} />
          <RangeSetting
            label="Grains"
            min={2}
            max={80}
            step={1}
            unit="k"
            value={count}
            onChange={setCount}
          />
          <RangeSetting
            label="Swell"
            min={0}
            max={2.5}
            step={0.1}
            value={swell}
            onChange={setSwell}
          />
          <RangeSetting
            label="Force"
            min={0.2}
            max={2.4}
            step={0.1}
            unit="×"
            value={force}
            onChange={setForce}
          />
        </>
      }
    >
      <ParticleSphere
        {...(look !== 'ink' && { colors: colors[look] })}
        grain={Math.max(1.5, 3.5 - count * 0.07)}
        count={count * 1000}
        swell={swell}
        force={force}
        className="size-full"
      />
    </DemoStage>
  );
}
