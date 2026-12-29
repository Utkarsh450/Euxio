import { Cloud, CloudLightning, CloudRain, Snowflake, Sun } from 'lucide-react';
import { MotionConfig, useReducedMotion } from 'motion/react';
import { useId, useState } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { DayChart } from './weather-card.chart';
import { clockOf, hourly } from './weather-card.math';
import { SkyView } from './weather-card.sky';
import { weatherCardStyles as styles } from './weather-card.styles';
import type { WeatherCardProps } from './weather-card.types';

const kinds = {
  sun: { Icon: Sun, words: 'Sunny' },
  cloud: { Icon: Cloud, words: 'Cloudy' },
  rain: { Icon: CloudRain, words: 'Rain' },
  snow: { Icon: Snowflake, words: 'Snow' },
  storm: { Icon: CloudLightning, words: 'Thunderstorm' },
} as const;

export function WeatherCard({ place, days, defaultDayId, className, ...props }: WeatherCardProps) {
  const id = useId();
  const [dayId, setDayId] = useState(defaultDayId);
  const [hour, setHour] = useState(14);
  const reducedMotion = useReducedMotion();
  const day = days.find((one) => one.id === dayId) ?? days[0];
  if (!day) return null;
  const temperatures = hourly(day.temperatures);
  const all = days.flatMap((one) => one.temperatures);

  return (
    <MotionConfig transition={reducedMotion ? instant : spring}>
      <section {...props} aria-labelledby={id} className={cn(styles.root, className)}>
        <SkyView sky={day.sky} />
        <div className={styles.content}>
          <p id={id} className={styles.place}>
            {place}
          </p>
          <p className={styles.when}>
            {day.name}, {clockOf(hour)}
          </p>
          <p className={styles.now}>
            <RollingNumber value={Math.round(temperatures[hour] ?? 0)} />
            <span>°</span>
          </p>
          <p className={styles.words}>
            {kinds[day.sky].words}
            <span className={styles.range}>
              {Math.round(Math.max(...temperatures))}° / {Math.round(Math.min(...temperatures))}°
            </span>
          </p>
          <DayChart
            temperatures={temperatures}
            low={Math.min(...all)}
            high={Math.max(...all)}
            hour={hour}
            onHourChange={setHour}
          />
          <fieldset aria-label="Days" className={styles.days}>
            {days.map((one) => {
              const { Icon, words } = kinds[one.sky];
              return (
                <button
                  key={one.id}
                  type="button"
                  aria-pressed={one.id === day.id}
                  onClick={() => setDayId(one.id)}
                  className={styles.day}
                >
                  <span aria-hidden>{one.name.slice(0, 3)}</span>
                  <Icon aria-hidden className={styles.icon} />
                  <span aria-hidden>{Math.round(Math.max(...one.temperatures))}°</span>
                  <span className="sr-only">
                    {one.name}, {words}, {Math.round(Math.max(...one.temperatures))} degrees
                  </span>
                </button>
              );
            })}
          </fieldset>
        </div>
      </section>
    </MotionConfig>
  );
}
