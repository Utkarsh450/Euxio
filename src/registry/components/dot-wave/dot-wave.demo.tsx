import { useState } from 'react';
import { agentCard } from '@/registry/core/agent-status';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { DotWave } from './dot-wave.component';
import { Card, Pill } from './dot-wave.demo.cards';
import { dotWaveMeta } from './dot-wave.meta';

const looks = [
  { value: 'fire', label: 'Fire' },
  { value: 'sea', label: 'Sea' },
  { value: 'meadow', label: 'Meadow' },
] as const;
type Look = (typeof looks)[number]['value'];
const palettes = {
  fire: ['#f5a300', '#ff7a1a', '#e5383b', '#1f6bff', '#00a3a3'],
  sea: ['#8ef0ff', '#00c2d1', '#1f6bff', '#0a3fd6'],
  meadow: ['#ffe14d', '#9bdc28', '#12a150', '#00a3a3'],
} as const;

const people = [
  { name: 'M', color: '#1f6bff' },
  { name: 'L', color: '#c94f00' },
  { name: 'A', color: '#0b7a3b' },
];

export function DotWaveDemo() {
  const [look, setLook] = useState<Look>('fire');
  const [gap, setGap] = useState(5);
  const [live, setLive] = useState(false);
  const [joined, setJoined] = useState(false);
  const wave = { colors: palettes[look], gap };
  const faces = [...people, ...(joined ? [{ name: 'Y', color: '#b3264f' }] : [])];
  return (
    <DemoStage
      name={dotWaveMeta.name}
      settings={
        <>
          <ChoiceSetting label="Colors" options={looks} value={look} onChange={setLook} />
          <RangeSetting
            label="Dots"
            min={4}
            max={10}
            step={1}
            unit="px"
            value={gap}
            onChange={setGap}
          />
        </>
      }
    >
      <div className="grid w-84 max-w-full gap-3">
        <DotWave {...wave} state={live ? 'live' : 'ready'} className={agentCard}>
          {live ? (
            <Card
              done
              title="Live"
              side="38 seconds"
              figure="2.5.0"
              unit="for everyone"
              rows={[
                ['Visitors on it', '100%'],
                ['Way back', '2.4.3, one click'],
              ]}
              action="Roll back"
              onPress={() => setLive(false)}
            />
          ) : (
            <Card
              done={false}
              title="Ready to ship"
              side="acme-web"
              figure="2.5.0"
              unit="new release"
              rows={[
                ['Changes', '12 commits'],
                ['Checks', '24 of 24 passed'],
              ]}
              action="Ship it"
              onPress={() => setLive(true)}
            />
          )}
        </DotWave>
        <DotWave {...wave} state={joined ? 'in' : 'out'} className={agentCard}>
          <Pill
            title={joined ? 'You’re in' : 'Design review'}
            text={joined ? '4 people, 00:12' : 'Mia, Leo and Ana wait'}
            action={joined ? 'Leave' : 'Join'}
            joined={joined}
            faces={faces.map(({ name, color }) => (
              <span
                key={name}
                aria-hidden
                style={{ background: color }}
                className="flex size-8 items-center justify-center rounded-full text-xs font-semibold text-white ring-2 ring-card"
              >
                {name}
              </span>
            ))}
            onPress={() => setJoined(!joined)}
          />
        </DotWave>
      </div>
    </DemoStage>
  );
}
