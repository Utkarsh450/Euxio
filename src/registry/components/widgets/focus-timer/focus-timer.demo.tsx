import { useState } from 'react';
import { RangeSetting, WidgetStage } from '@/registry/demo-kit';
import { FocusTimer } from './focus-timer.component';
import { focusTimerMeta } from './focus-timer.meta';

export function FocusTimerDemo() {
  const [minutes, setMinutes] = useState(25);
  return (
    <WidgetStage
      name={focusTimerMeta.name}
      size="wide"
      fixed={['corners']}
      settings={
        <RangeSetting
          label="Minutes"
          min={1}
          max={60}
          unit=" min"
          value={minutes}
          onChange={setMinutes}
        />
      }
    >
      {(tone) => <FocusTimer key={minutes} tone={tone} label="Focus" minutes={minutes} />}
    </WidgetStage>
  );
}
