import type { ComponentPropsWithRef } from 'react';

export type Sky = 'sun' | 'cloud' | 'rain' | 'snow' | 'storm';

export interface WeatherDay {
  id: string;
  /** The full name, for example "Monday". */
  name: string;
  sky: Sky;
  /** The temperature at the start of 24 hours, or at any even steps through the day. */
  temperatures: readonly number[];
}

export interface WeatherCardProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  place: string;
  days: readonly WeatherDay[];
  /** The first day when left out. */
  defaultDayId?: string;
}
