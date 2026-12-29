import { useState } from 'react';
import { DemoStage, demoSettingStyles as setting } from '@/registry/demo-kit';
import { WeatherCard } from './weather-card.component';
import { weatherCardMeta } from './weather-card.meta';

const days = [
  { id: 'mon', name: 'Monday', sky: 'sun', temperatures: [11, 10, 12, 17, 21, 23, 20, 15, 13] },
  { id: 'tue', name: 'Tuesday', sky: 'cloud', temperatures: [12, 12, 13, 15, 17, 18, 16, 14, 12] },
  { id: 'wed', name: 'Wednesday', sky: 'rain', temperatures: [11, 10, 10, 12, 13, 12, 11, 10, 9] },
  { id: 'thu', name: 'Thursday', sky: 'storm', temperatures: [10, 11, 13, 16, 18, 14, 11, 10, 8] },
  { id: 'fri', name: 'Friday', sky: 'snow', temperatures: [1, 0, -2, -1, 1, 2, 0, -2, -4] },
] as const;

const toFahrenheit = (celsius: number) => celsius * 1.8 + 32;

export function WeatherCardDemo() {
  const [fahrenheit, setFahrenheit] = useState(false);
  return (
    <DemoStage
      name={weatherCardMeta.name}
      settings={
        <label className={setting.row}>
          Fahrenheit
          <input
            type="checkbox"
            checked={fahrenheit}
            onChange={(event) => setFahrenheit(event.target.checked)}
            className={setting.checkbox}
          />
        </label>
      }
    >
      <WeatherCard
        place="Bergen"
        days={
          fahrenheit
            ? days.map((day) => ({ ...day, temperatures: day.temperatures.map(toFahrenheit) }))
            : days
        }
      />
    </DemoStage>
  );
}
