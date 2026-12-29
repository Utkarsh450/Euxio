import { useState } from 'react';
import { demoSettingStyles as setting, WidgetStage } from '@/registry/demo-kit';
import { WorldTime } from './world-time.component';
import { worldTimeMeta } from './world-time.meta';

const cities = [
  { city: 'London', timeZone: 'Europe/London' },
  { city: 'New York', timeZone: 'America/New_York' },
  { city: 'Tokyo', timeZone: 'Asia/Tokyo' },
  { city: 'Mumbai', timeZone: 'Asia/Kolkata' },
];

export function WorldTimeDemo() {
  const [city, setCity] = useState('London');
  const place = cities.find((one) => one.city === city);
  return (
    <WidgetStage
      name={worldTimeMeta.name}
      size="small"
      tone="paper"
      settings={
        <label className={setting.row}>
          City
          <select
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className={setting.select}
          >
            {cities.map((one) => (
              <option key={one.city}>{one.city}</option>
            ))}
          </select>
        </label>
      }
    >
      {(tone) => place && <WorldTime tone={tone} {...place} />}
    </WidgetStage>
  );
}
