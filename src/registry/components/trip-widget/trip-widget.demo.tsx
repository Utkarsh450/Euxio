import { useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { clockText } from '@/registry/core/widget';
import { TripWidget } from './trip-widget.component';
import { tripWidgetMeta } from './trip-widget.meta';

export function TripWidgetDemo() {
  const [distance, setDistance] = useState(5600);
  const seconds = distance / 3;
  return (
    <WidgetStage
      name={tripWidgetMeta.name}
      size="wide"
      tone="graphite"
      every={1200}
      onTick={() => setDistance(distance >= 8000 ? 640 : distance + 60)}
    >
      {(tone) => (
        <TripWidget
          tone={tone}
          label="Evening run"
          distance={distance}
          total={8000}
          facts={[
            { label: 'Duration', value: clockText(seconds) },
            { label: 'Speed', value: '10.8 km/h' },
            { label: 'Energy', value: `${Math.round(distance * 0.073)} kcal` },
          ]}
        />
      )}
    </WidgetStage>
  );
}
