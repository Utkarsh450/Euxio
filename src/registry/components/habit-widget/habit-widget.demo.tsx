import { SneakerMoveIcon } from '@phosphor-icons/react/dist/csr/SneakerMove';
import { useState } from 'react';
import { RangeSetting, WidgetStage } from '@/registry/demo-kit';
import { HabitWidget } from './habit-widget.component';
import { habitWidgetMeta } from './habit-widget.meta';

export function HabitWidgetDemo() {
  const [done, setDone] = useState(15);
  const [step, setStep] = useState(10);
  return (
    <WidgetStage
      name={habitWidgetMeta.name}
      size="small"
      tone="graphite"
      settings={
        <RangeSetting
          label="One press"
          note="Press the ring to add it"
          min={5}
          max={20}
          step={5}
          unit=" min"
          value={step}
          onChange={setStep}
        />
      }
    >
      {(tone) => (
        <HabitWidget
          tone={tone}
          name="Morning run"
          icon={<SneakerMoveIcon weight="fill" />}
          done={done}
          goal={40}
          unit="min"
          step={step}
          onDoneChange={setDone}
        />
      )}
    </WidgetStage>
  );
}
