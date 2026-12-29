import { useState } from 'react';
import { RangeSetting, WidgetStage } from '@/registry/demo-kit';
import { CompassWidget } from './compass-widget.component';
import { compassWidgetMeta } from './compass-widget.meta';

export function CompassWidgetDemo() {
  const [heading, setHeading] = useState(18);
  return (
    <WidgetStage
      name={compassWidgetMeta.name}
      size="small"
      fixed={['corners']}
      every={2400}
      onTick={() => setHeading(Math.round((heading + (Math.random() - 0.42) * 90 + 360) % 360))}
      settings={
        <RangeSetting
          label="Heading"
          min={0}
          max={359}
          unit="°"
          value={heading}
          onChange={setHeading}
        />
      }
    >
      {(tone) => <CompassWidget tone={tone} heading={heading} />}
    </WidgetStage>
  );
}
