import { useState } from 'react';
import { demoSettingStyles as setting, WidgetStage } from '@/registry/demo-kit';
import { ClockWidget } from './clock-widget.component';
import { clockWidgetMeta } from './clock-widget.meta';

const cities = {
  'Asia/Kolkata': 'Mumbai',
  'Asia/Tokyo': 'Tokyo',
  'Europe/London': 'London',
  'America/New_York': 'New York',
} as const;

export function ClockWidgetDemo() {
  const [zone, setZone] = useState('Asia/Kolkata');
  const city = Object.entries(cities).find(([key]) => key === zone)?.[1] ?? '';
  return (
    <WidgetStage
      name={clockWidgetMeta.name}
      size="small"
      fixed={['corners']}
      settings={
        <label className={setting.row}>
          City
          <select
            value={zone}
            onChange={(event) => setZone(event.target.value)}
            className={setting.select}
          >
            {Object.entries(cities).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      }
    >
      {(tone) => <ClockWidget tone={tone} timeZone={zone} city={city} />}
    </WidgetStage>
  );
}
