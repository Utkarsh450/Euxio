import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting, SwitchSetting } from '@/registry/demo-kit';
import { ParticleCountdown } from './particle-countdown.component';
import { particleCountdownMeta } from './particle-countdown.meta';

const accents = [
  { value: '#4d7cdc', label: 'Blue', color: '#4d7cdc' },
  { value: '#e8437f', label: 'Pink', color: '#e8437f' },
  { value: '#f5a300', label: 'Amber', color: '#f5a300' },
] as const;
type Accent = (typeof accents)[number]['value'];

const DAY = 86_400_000;
/** Always the same, far enough away, and never a round number. */
const launch = () => new Date(Date.now() + 12 * DAY + 7 * 3_600_000 + 24 * 60_000 + 11_000);

export function ParticleCountdownDemo() {
  const [accent, setAccent] = useState<Accent>('#4d7cdc');
  const [burst, setBurst] = useState(1);
  const [days, setDays] = useState(true);
  const [to] = useState(launch);
  return (
    <DemoStage
      name={particleCountdownMeta.name}
      settings={
        <>
          <ChoiceSetting label="Color" options={accents} value={accent} onChange={setAccent} />
          <RangeSetting
            label="Burst"
            min={0}
            max={2}
            step={0.1}
            unit="×"
            value={burst}
            onChange={setBurst}
          />
          <SwitchSetting label="Days" checked={days} onChange={setDays} />
        </>
      }
    >
      <ParticleCountdown
        label="Until the new shop opens"
        to={to}
        accent={accent}
        burst={burst}
        days={days}
        className="max-w-2xl"
      />
    </DemoStage>
  );
}
