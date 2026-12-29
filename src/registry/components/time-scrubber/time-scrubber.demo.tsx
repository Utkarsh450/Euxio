import { useState } from 'react';
import { demoSettingStyles as setting, DemoStage, SelectSetting } from '@/registry/demo-kit';
import { TimeScrubber } from './time-scrubber.component';
import { timeScrubberMeta } from './time-scrubber.meta';

const steps = [5, 15, 30].map((value) => ({ value, label: `${value} minutes` }));

export function TimeScrubberDemo() {
  const [time, setTime] = useState(9 * 60 + 30);
  const [step, setStep] = useState(15);
  const [clock24, setClock24] = useState(false);
  return (
    <DemoStage
      name={timeScrubberMeta.name}
      settings={
        <>
          <SelectSetting
            label="Every"
            note="Drag the ruler to feel it"
            options={steps}
            value={step}
            onChange={setStep}
          />
          <label className={setting.row}>
            24-hour clock
            <input
              type="checkbox"
              checked={clock24}
              onChange={(event) => setClock24(event.target.checked)}
              className={setting.checkbox}
            />
          </label>
        </>
      }
    >
      <TimeScrubber
        label="Meeting time"
        value={time}
        onValueChange={setTime}
        step={step}
        format={clock24 ? '24h' : '12h'}
      />
    </DemoStage>
  );
}
