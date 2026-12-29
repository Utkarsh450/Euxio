import type { ComponentPropsWithRef } from 'react';

export interface GlobePlace {
  id: string;
  label: string;
  /** A second word beside it, for example a number. */
  note?: string;
  latitude: number;
  longitude: number;
}

export interface LivingGlobeProps extends Omit<
  ComponentPropsWithRef<'section'>,
  'children' | 'onSelect'
> {
  /** What the globe shows, for screen readers. */
  label: string;
  places?: readonly GlobePlace[];
  /** The moment whose day and night it shows, in milliseconds. Left out, it is now. */
  time?: number;
  /** Turns in a minute, while nobody holds it. */
  speed?: number;
  /** Any CSS color except variables, for the lights at night. */
  lights?: string;
  onSelect?: (id: string) => void;
}
