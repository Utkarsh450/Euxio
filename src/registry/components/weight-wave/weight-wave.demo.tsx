import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { WeightWave } from './weight-wave.component';
import { weightWaveMeta } from './weight-wave.meta';

const idles = [
  { value: 'wave', label: 'Slow wave' },
  { value: 'rest', label: 'Rest' },
] as const;

export function WeightWaveDemo() {
  const [reach, setReach] = useState(140);
  const [bold, setBold] = useState(800);
  const [lift, setLift] = useState(0.06);
  const [idle, setIdle] = useState<(typeof idles)[number]['value']>('wave');
  return (
    <DemoStage
      name={weightWaveMeta.name}
      tryOut="sweep"
      settings={
        <>
          <RangeSetting
            label="Reach"
            min={40}
            max={320}
            step={10}
            unit=" px"
            value={reach}
            onChange={setReach}
          />
          <RangeSetting
            label="Boldest"
            min={400}
            max={900}
            step={50}
            value={bold}
            onChange={setBold}
          />
          <RangeSetting
            label="Lift"
            min={0}
            max={0.3}
            step={0.02}
            value={lift}
            onChange={setLift}
          />
          <ChoiceSetting label="Pointer away" options={idles} value={idle} onChange={setIdle} />
        </>
      }
    >
      <p className="text-center text-4xl leading-[1.05] tracking-[-0.02em] text-balance @2xl:text-8xl">
        <WeightWave
          text="Feel the weight"
          weights={[250, bold]}
          reach={reach}
          lift={lift}
          idle={idle === 'wave'}
        />
      </p>
    </DemoStage>
  );
}
