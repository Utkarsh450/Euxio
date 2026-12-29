import { useState } from 'react';
import { RangeSetting, WidgetStage } from '@/registry/demo-kit';
import { FlightWidget } from './flight-widget.component';
import { flightWidgetMeta } from './flight-widget.meta';

export function FlightWidgetDemo() {
  const [percent, setPercent] = useState(38);
  return (
    <WidgetStage
      name={flightWidgetMeta.name}
      size="small"
      tone="graphite"
      every={1000}
      onTick={() => setPercent(percent >= 100 ? 0 : percent + 1)}
      settings={
        <RangeSetting
          label="On its way"
          min={0}
          max={100}
          unit="%"
          value={percent}
          onChange={setPercent}
        />
      }
    >
      {(tone) => (
        <FlightWidget
          tone={tone}
          from={{ code: 'JFK', city: 'New York', time: '09:15' }}
          to={{ code: 'CDG', city: 'Paris', time: '21:40' }}
          progress={percent / 100}
          minutes={445}
        />
      )}
    </WidgetStage>
  );
}
