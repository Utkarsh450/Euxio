import { useState } from 'react';
import { cn } from '@/registry/core/utils';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { SeesawSwitch } from './seesaw-switch.component';
import { seesawSwitchMeta } from './seesaw-switch.meta';
import { check, cross, moon, sun } from './seesaw-switch.signs';

const looks = [
  { value: 'sky', label: 'Sun and moon' },
  { value: 'state', label: 'Off and on' },
] as const;
const kinds = {
  sky: {
    label: 'Dark mode',
    words: ['DAY', 'NIGHT'],
    lights: ['#ffa31a', '#7f88ff'],
    pictures: [sun, moon],
  },
  state: {
    label: 'Notifications',
    words: ['OFF', 'ON'],
    lights: ['#ff5a4f', '#1fc98a'],
    pictures: [cross, check],
  },
} as const;

export function SeesawSwitchDemo() {
  const [look, setLook] = useState<keyof typeof kinds>('sky');
  const [isOn, setIsOn] = useState(false);
  const [width, setWidth] = useState(300);
  return (
    <DemoStage
      fill
      name={seesawSwitchMeta.name}
      settings={
        <>
          <ChoiceSetting label="Pictures" options={looks} value={look} onChange={setLook} />
          <RangeSetting
            label="Width"
            min={140}
            max={480}
            step={20}
            unit=" px"
            value={width}
            onChange={setWidth}
          />
        </>
      }
    >
      <div
        className={cn(
          'flex size-full items-center justify-center overflow-hidden transition-colors duration-700 ease-out',
          isOn ? 'bg-[#0c0d13]' : 'bg-[#dcd9d3]',
        )}
      >
        <div className="@2xl:scale-140">
          <SeesawSwitch
            key={look}
            {...kinds[look]}
            checked={isOn}
            onCheckedChange={setIsOn}
            width={width}
          />
        </div>
      </div>
    </DemoStage>
  );
}
